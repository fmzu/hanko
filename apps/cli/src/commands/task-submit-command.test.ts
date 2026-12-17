import { expect, test } from "bun:test"
import { writeFile } from "node:fs/promises"
import { join } from "node:path"
import { listRefs } from "@hanko/core/store/list-refs"
import { commitFiles } from "@hanko/core/test/commit-files"
import { makeBranchRepo } from "@hanko/core/test/make-branch-repo"
import { taskStartCommand } from "@/commands/task-start-command"
import { taskSubmitCommand } from "@/commands/task-submit-command"
import { makeInput } from "@/test/make-input"

async function startTask(): Promise<{ cwd: string; directory: string; issueId: string }> {
  const repo = await makeBranchRepo()
  const started = await taskStartCommand(
    makeInput({ cwd: repo.cwd, positionals: [], options: { json: true, title: "直す" } }),
  )
  const output = JSON.parse(started.stdout)

  return { cwd: repo.cwd, directory: output.directory, issueId: output.id }
}

function submit(directory: string, options: Parameters<typeof makeInput>[0]["options"] = {}) {
  return taskSubmitCommand(
    makeInput({ cwd: directory, positionals: [], options: { json: true, ...options } }),
  )
}

async function countRefs(props: { cwd: string; prefix: string }): Promise<number | null> {
  const refs = await listRefs(props)

  return refs instanceof Error ? null : refs.size
}

test("task start → コミット → submit で、Issue に紐づく PR ができる（題の既定は Issue の題）", async () => {
  const task = await startTask()

  await commitFiles(task.directory, { "a.txt": "a" })

  const output = JSON.parse((await submit(task.directory)).stdout)

  expect(output).toMatchObject({
    ok: true,
    sent: true,
    prCreated: true,
    targetBranch: "main",
    issueId: task.issueId,
  })
  expect(await countRefs({ cwd: task.cwd, prefix: "refs/hanko/prs/" })).toBe(1)
})

test("2回目の submit は、PR を出し直さず送るだけにする", async () => {
  const task = await startTask()

  await commitFiles(task.directory, { "a.txt": "a" })

  const first = JSON.parse((await submit(task.directory)).stdout)

  await commitFiles(task.directory, { "b.txt": "b" })

  const second = JSON.parse((await submit(task.directory)).stdout)

  expect(second).toMatchObject({ ok: true, prCreated: false, id: first.id })
  expect(await countRefs({ cwd: task.cwd, prefix: "refs/hanko/prs/" })).toBe(1)
})

test("コミットしていない変更があれば断る", async () => {
  const task = await startTask()

  await commitFiles(task.directory, { "a.txt": "a" })
  await writeFile(join(task.directory, "wip.txt"), "wip")

  const result = await submit(task.directory)

  expect(result.exitCode).toBe(1)
  expect(JSON.parse(result.stdout).error).toContain("コミットしていない変更")
  expect(await listRefs({ cwd: task.cwd, prefix: "refs/hanko/prs/" })).toEqual(new Map())
})

test("task start で作ったブランチでなければ断る", async () => {
  const repo = await makeBranchRepo()
  const result = await submit(repo.cwd)

  expect(result.exitCode).toBe(1)
  expect(JSON.parse(result.stdout).error).toContain("task start で作ったブランチではない")
})
