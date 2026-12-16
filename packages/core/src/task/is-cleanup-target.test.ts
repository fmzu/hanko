import { expect, test } from "bun:test"
import { realpath, rm } from "node:fs/promises"
import { samplePr } from "#/test/sample-pr"
import { isCleanupTarget } from "#/task/is-cleanup-target"
import { makeTaskRepo } from "#/test/make-task-repo"

test("マージ済みの PR の worktree は候補で、今いる worktree と開いている PR の worktree は候補にしない", async () => {
  const repo = await makeTaskRepo()
  const worktree = repo.task
  const merged = [{ ...samplePr({}), sourceBranch: worktree.branch, state: "merged" as const }]
  const open = [{ ...samplePr({}), sourceBranch: worktree.branch, state: "open" as const }]
  const outside = await realpath(repo.cwd)
  const inside = await realpath(worktree.directory)

  expect(await isCleanupTarget({ prs: merged, worktree, here: outside })).toBe(true)
  expect(await isCleanupTarget({ prs: merged, worktree, here: inside })).toBe(false)
  expect(await isCleanupTarget({ prs: open, worktree, here: outside })).toBe(false)
})

test("フォルダが手で消されていれば、候補にせず理由を Error で返す", async () => {
  const repo = await makeTaskRepo()
  const worktree = repo.task
  const merged = [{ ...samplePr({}), sourceBranch: worktree.branch, state: "merged" as const }]

  await rm(worktree.directory, { recursive: true, force: true })

  const target = await isCleanupTarget({ prs: merged, worktree, here: await realpath(repo.cwd) })

  expect(target).toBeInstanceOf(Error)
  expect(String(target)).toContain("フォルダが無い")
})
