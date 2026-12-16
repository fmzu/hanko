import { expect, test } from "bun:test"
import { gitText } from "#/git/git-text"
import { findTaskWorktrees } from "#/task/find-task-worktrees"
import { makeTaskRepo } from "#/test/make-task-repo"
import { makeTempRepo } from "#/test/make-temp-repo"

test("結びつけの設定がある worktree だけを返す（元のリポジトリは除く）", async () => {
  const repo = await makeTaskRepo()
  const other = `${repo.task.directory}-other`

  await gitText({
    cwd: repo.cwd,
    args: ["worktree", "add", "--quiet", "-b", "plain", "--", other],
    input: null,
  })

  expect(await findTaskWorktrees(repo.cwd)).toEqual([repo.task])
})

test("git のリポジトリでなければ Error", async () => {
  await makeTempRepo()

  expect(await findTaskWorktrees("/")).toBeInstanceOf(Error)
})
