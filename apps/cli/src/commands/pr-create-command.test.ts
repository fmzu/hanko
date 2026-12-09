import { expect, test } from "bun:test"
import { createIssue } from "@hanko/core/issue/create-issue"
import { gitText } from "@hanko/core/git/git-text"
import { getPr } from "@hanko/core/pr/get-pr"
import { listRefs } from "@hanko/core/store/list-refs"
import { makeBranchRepo } from "@hanko/core/test/make-branch-repo"
import { prCreateCommand } from "@/commands/pr-create-command"
import { makeInput } from "@/test/make-input"

test("今いるブランチから既定のブランチへ PR を出し、記録も置き場へ送る", async () => {
  const repo = await makeBranchRepo()
  const issueId = String(
    await createIssue({
      cwd: repo.cwd,
      author: { name: "A", email: "a@example.com" },
      title: "題",
      body: "",
    }),
  )
  const result = await prCreateCommand(
    makeInput({
      cwd: repo.cwd,
      positionals: [],
      options: { json: true, title: "直す", issue: issueId.slice(0, 6) },
    }),
  )
  const output = JSON.parse(result.stdout)
  const remoteRefs = await listRefs({ cwd: repo.remotePath, prefix: "refs/hanko/prs/" })

  expect(output).toMatchObject({
    ok: true,
    sent: true,
    sourceBranch: "feature",
    targetBranch: "main",
    issueId,
  })
  expect(await getPr({ cwd: repo.cwd, prId: output.id })).toMatchObject({ title: "直す", issueId })
  expect(remoteRefs instanceof Error ? null : remoteRefs.size).toBe(1)
})

test("入れ先が置き場に無ければ失敗し、PR を作らない", async () => {
  const repo = await makeBranchRepo()
  const result = await prCreateCommand(
    makeInput({ cwd: repo.cwd, positionals: [], options: { title: "直す", target: "develop" } }),
  )

  expect(result.exitCode).toBe(1)
  expect(await listRefs({ cwd: repo.cwd, prefix: "refs/hanko/prs/" })).toEqual(new Map())
})

test("同じ元 → 入れ先の PR を重ねて出すと、注意を出す（PR は出す）", async () => {
  const repo = await makeBranchRepo()
  const input = makeInput({
    cwd: repo.cwd,
    positionals: [],
    options: { json: true, title: "直す" },
  })
  const first = JSON.parse((await prCreateCommand(input)).stdout)
  const second = JSON.parse((await prCreateCommand(input)).stdout)

  expect(first.warnings).toEqual([])
  expect(second.ok).toBe(true)
  expect(second.warnings[0]).toContain(`同じ feature → main の PR がもう開いている: ${first.id}`)
})

test("入れ先にもう入っている元のブランチからは PR を出さない", async () => {
  const repo = await makeBranchRepo()

  await gitText({ cwd: repo.cwd, args: ["push", "--quiet", "origin", "feature:main"], input: null })

  const result = await prCreateCommand(
    makeInput({ cwd: repo.cwd, positionals: [], options: { title: "直す" } }),
  )

  expect(result.exitCode).toBe(1)
  expect(result.stderr).toContain("入れるものが無い")
})
