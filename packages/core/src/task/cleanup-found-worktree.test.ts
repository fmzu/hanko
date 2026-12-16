import { expect, test } from "bun:test"
import { realpath, rm } from "node:fs/promises"
import { samplePr } from "#/test/sample-pr"
import { cleanupFoundWorktree } from "#/task/cleanup-found-worktree"
import { makeTaskRepo } from "#/test/make-task-repo"

test("開いている PR の worktree は何もせず null", async () => {
  const repo = await makeTaskRepo()
  const prs = [{ ...samplePr({}), sourceBranch: repo.task.branch, state: "open" as const }]
  const here = await realpath(repo.cwd)

  expect(
    await cleanupFoundWorktree({ cwd: repo.cwd, remote: "origin", prs, worktree: repo.task, here }),
  ).toBeNull()
  expect(await Bun.file(`${repo.task.directory}/.git`).exists()).toBe(true)
})

test("フォルダが手で消されたマージ済みの worktree は、理由を知らせる", async () => {
  const repo = await makeTaskRepo()
  const prs = [{ ...samplePr({}), sourceBranch: repo.task.branch, state: "merged" as const }]
  const here = await realpath(repo.cwd)

  await rm(repo.task.directory, { recursive: true, force: true })

  expect(
    await cleanupFoundWorktree({ cwd: repo.cwd, remote: "origin", prs, worktree: repo.task, here }),
  ).toContain("フォルダが無い")
})
