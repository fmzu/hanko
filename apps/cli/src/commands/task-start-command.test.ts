import { join, sep } from "node:path"
import { expect, test } from "bun:test"
import { writeFile } from "node:fs/promises"
import { getCommit } from "@hanko/core/git/get-commit"
import { getCurrentBranch } from "@hanko/core/git/get-current-branch"
import { readBranchConfig } from "@hanko/core/git/read-branch-config"
import { getIssue } from "@hanko/core/issue/get-issue"
import { listRefs } from "@hanko/core/store/list-refs"
import { makeBranchRepo } from "@hanko/core/test/make-branch-repo"
import { taskStartCommand } from "@/commands/task-start-command"
import { makeInput } from "@/test/make-input"

async function countRefs(props: { cwd: string; prefix: string }): Promise<number | null> {
  const refs = await listRefs(props)

  return refs instanceof Error ? null : refs.size
}

test("Issue を立て、入れ先の先頭から分けたブランチを worktree に出し、結びつけを書く", async () => {
  const repo = await makeBranchRepo()
  const result = await taskStartCommand(
    makeInput({
      cwd: repo.cwd,
      positionals: [],
      options: { json: true, title: "直す", body: "本文" },
    }),
  )
  const output = JSON.parse(result.stdout)
  const main = await getCommit({ cwd: repo.remotePath, revision: "refs/heads/main" })

  expect(output).toMatchObject({
    ok: true,
    sent: true,
    targetBranch: "main",
    branch: `task/${output.shortId}`,
  })
  expect(output.directory).toContain(join(".worktrees", output.shortId))
  expect(await getCurrentBranch(output.directory)).toBe(output.branch)
  expect(await getCommit({ cwd: repo.cwd, revision: `refs/heads/${output.branch}` })).toBe(main)
  expect(await readBranchConfig({ cwd: repo.cwd, branch: output.branch, name: "hankoIssue" })).toBe(
    output.id,
  )
  expect(await getIssue({ cwd: repo.cwd, issueId: output.id })).toMatchObject({
    title: "直す",
    body: "本文",
  })
  expect(await countRefs({ cwd: repo.remotePath, prefix: "refs/hanko/issues/" })).toBe(1)
})

test("人向けの出力に、Issue・ブランチ・作業場所が出る", async () => {
  const repo = await makeBranchRepo()
  const result = await taskStartCommand(
    makeInput({ cwd: repo.cwd, positionals: [], options: { title: "直す" } }),
  )

  expect(result.stdout).toContain("作業を始めた: Issue")
  expect(result.stdout).toContain("ブランチ: task/")
  expect(result.stdout).toContain(`.worktrees${sep}`)
})

test("入れ先が置き場に無ければ、Issue を立てずに失敗する", async () => {
  const repo = await makeBranchRepo()
  const result = await taskStartCommand(
    makeInput({ cwd: repo.cwd, positionals: [], options: { title: "直す", target: "develop" } }),
  )

  expect(result.exitCode).toBe(1)
  expect(await listRefs({ cwd: repo.cwd, prefix: "refs/hanko/issues/" })).toEqual(new Map())
})

test("作業場所を作れなければ、ブランチを残さず、エラーに Issue の ID を入れる", async () => {
  const repo = await makeBranchRepo()

  await writeFile(`${repo.cwd}.worktrees`, "邪魔")

  const result = await taskStartCommand(
    makeInput({ cwd: repo.cwd, positionals: [], options: { json: true, title: "直す" } }),
  )
  const issues = await listRefs({ cwd: repo.cwd, prefix: "refs/hanko/issues/" })
  const issueId = issues instanceof Error ? "" : ([...issues.keys()][0]?.split("/").at(-1) ?? "")

  expect(JSON.parse(result.stdout).ok).toBe(false)
  expect(JSON.parse(result.stdout).error).toContain(issueId)
  expect(issueId).not.toBe("")
  expect(
    await getCommit({ cwd: repo.cwd, revision: `refs/heads/task/${issueId.slice(0, 7)}` }),
  ).toBeInstanceOf(Error)
})
