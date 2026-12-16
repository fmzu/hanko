import { expect, test } from "bun:test"
import { access } from "node:fs/promises"
import { getAuthor } from "@hanko/core/git/get-author"
import { getCommit } from "@hanko/core/git/get-commit"
import { recordMerge } from "@hanko/core/pr/record-merge"
import { makeBranchRepo } from "@hanko/core/test/make-branch-repo"
import { makeTaskRepo } from "@hanko/core/test/make-task-repo"
import { openTaskPr } from "@hanko/core/test/open-task-pr"
import { receiveForTask } from "@/receive-for-task"

test("置き場からブランチを受け取り、置き場の名前を返す", async () => {
  const repo = await makeBranchRepo()
  const received = await receiveForTask(repo.cwd)

  expect(received instanceof Error ? null : received.remote).toBe("origin")
  expect(
    await getCommit({ cwd: repo.cwd, revision: "refs/remotes/origin/main" }),
  ).not.toBeInstanceOf(Error)
})

test("マージ済みの task の worktree を片付ける", async () => {
  const repo = await makeTaskRepo()
  const prId = await openTaskPr(repo)
  const author = await getAuthor(repo.cwd)
  const targetSha = String(await getCommit({ cwd: repo.cwd, revision: "refs/heads/main" }))

  await recordMerge({
    cwd: repo.cwd,
    prId,
    author: author instanceof Error ? { name: "", email: "" } : author,
    targetSha,
    outside: false,
  })

  expect(await receiveForTask(repo.cwd)).toEqual({ remote: "origin", warnings: [] })
  expect(access(repo.task.directory)).rejects.toThrow()
})

test("置き場を受け取れなければ Error", async () => {
  const repo = await makeBranchRepo()

  expect(await receiveForTask(repo.cwd.concat("-none"))).toBeInstanceOf(Error)
})
