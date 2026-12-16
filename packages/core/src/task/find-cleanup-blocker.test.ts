import { expect, test } from "bun:test"
import { writeFile } from "node:fs/promises"
import { join } from "node:path"
import { findCleanupBlocker } from "#/task/find-cleanup-blocker"
import { commitFiles } from "#/test/commit-files"
import { makeTaskRepo } from "#/test/make-task-repo"
import { openTaskPr } from "#/test/open-task-pr"

test("書きかけも未送信のコミットも無ければ null", async () => {
  const repo = await makeTaskRepo()

  await openTaskPr(repo)

  expect(
    await findCleanupBlocker({ cwd: repo.cwd, remote: "origin", worktree: repo.task }),
  ).toBeNull()
})

test("書きかけがあれば理由を返す", async () => {
  const repo = await makeTaskRepo()

  await openTaskPr(repo)
  await writeFile(join(repo.task.directory, "wip.txt"), "wip")

  expect(await findCleanupBlocker({ cwd: repo.cwd, remote: "origin", worktree: repo.task })).toBe(
    "書きかけがある",
  )
})

test("置き場へ送っていないコミットがあれば理由を返す", async () => {
  const repo = await makeTaskRepo()

  await openTaskPr(repo)
  await commitFiles(repo.task.directory, { "more.txt": "more" })

  expect(await findCleanupBlocker({ cwd: repo.cwd, remote: "origin", worktree: repo.task })).toBe(
    "置き場へ送っていないコミットがある",
  )
})

test("置き場にブランチが無ければ送っていない扱い", async () => {
  const repo = await makeTaskRepo()

  expect(await findCleanupBlocker({ cwd: repo.cwd, remote: "origin", worktree: repo.task })).toBe(
    "置き場へ送っていないコミットがある",
  )
})
