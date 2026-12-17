import { expect, test } from "bun:test"
import { writeFile } from "node:fs/promises"
import { join } from "node:path"
import { makeTaskRepo } from "@hanko/core/test/make-task-repo"
import { readTaskBranch } from "@/read-task-branch"

test("task のブランチなら、ブランチ・Issue・入れ先を返す", async () => {
  const repo = await makeTaskRepo()

  expect(await readTaskBranch(repo.task.directory)).toEqual({
    branch: repo.task.branch,
    issueId: repo.issueId,
    targetBranch: "main",
  })
})

test("task start で作ったブランチでなければ Error", async () => {
  const repo = await makeTaskRepo()
  const result = await readTaskBranch(repo.cwd)

  expect(result instanceof Error ? result.message : null).toContain(
    "task start で作ったブランチではない",
  )
})

test("コミットしていない変更があれば Error", async () => {
  const repo = await makeTaskRepo()

  await writeFile(join(repo.task.directory, "wip.txt"), "wip")

  const result = await readTaskBranch(repo.task.directory)

  expect(result instanceof Error ? result.message : null).toContain("コミットしていない変更")
})
