import { expect, test } from "bun:test"
import { access, writeFile } from "node:fs/promises"
import { join } from "node:path"
import { getCommit } from "#/git/get-commit"
import { closePr } from "#/pr/close-pr"
import { recordMerge } from "#/pr/record-merge"
import { cleanupTaskWorktrees } from "#/task/cleanup-task-worktrees"
import { makeTaskRepo } from "#/test/make-task-repo"
import { openTaskPr } from "#/test/open-task-pr"

const author = { name: "A", email: "a@example.com" }

async function mergePr(repo: Awaited<ReturnType<typeof makeTaskRepo>>, prId: string) {
  const targetSha = String(await getCommit({ cwd: repo.cwd, revision: "refs/heads/main" }))

  return recordMerge({ cwd: repo.cwd, prId, author, targetSha, outside: false })
}

test("マージ済みの PR の worktree とブランチを消す", async () => {
  const repo = await makeTaskRepo()
  const prId = await openTaskPr(repo)

  await mergePr(repo, prId)

  expect(await cleanupTaskWorktrees({ cwd: repo.cwd, remote: "origin" })).toEqual([])
  expect(access(repo.task.directory)).rejects.toThrow()
  expect(
    await getCommit({ cwd: repo.cwd, revision: `refs/heads/${repo.task.branch}` }),
  ).toBeInstanceOf(Error)
})

test("書きかけがあれば残して、理由を知らせる", async () => {
  const repo = await makeTaskRepo()
  const prId = await openTaskPr(repo)

  await mergePr(repo, prId)
  await writeFile(join(repo.task.directory, "wip.txt"), "wip")

  const warnings = await cleanupTaskWorktrees({ cwd: repo.cwd, remote: "origin" })

  expect(warnings).toHaveLength(1)
  expect(warnings[0]).toContain("書きかけがある")
  await access(join(repo.task.directory, "wip.txt"))
})

test("閉じた PR の worktree は消さず、知らせもしない", async () => {
  const repo = await makeTaskRepo()
  const prId = await openTaskPr(repo)

  await closePr({ cwd: repo.cwd, prId, author })

  expect(await cleanupTaskWorktrees({ cwd: repo.cwd, remote: "origin" })).toEqual([])
  await access(repo.task.directory)
})

test("開いている PR や、PR がまだ無い worktree は消さない", async () => {
  const repo = await makeTaskRepo()

  expect(await cleanupTaskWorktrees({ cwd: repo.cwd, remote: "origin" })).toEqual([])

  await openTaskPr(repo)

  expect(await cleanupTaskWorktrees({ cwd: repo.cwd, remote: "origin" })).toEqual([])
  await access(repo.task.directory)
})

test("今いる worktree は、マージ済みでも消さない", async () => {
  const repo = await makeTaskRepo()
  const prId = await openTaskPr(repo)

  await mergePr(repo, prId)

  expect(await cleanupTaskWorktrees({ cwd: repo.task.directory, remote: "origin" })).toEqual([])
  expect(await access(repo.task.directory)).toBeNull()
})
