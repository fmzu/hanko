import { expect, test } from "bun:test"
import { basename, dirname, join } from "node:path"
import { realpath } from "node:fs/promises"
import { planTaskWorktree } from "#/task/plan-task-worktree"
import { makeTempRepo } from "#/test/make-temp-repo"

test("ブランチは task/<短い ID>、worktree はリポジトリの隣の .worktrees の下", async () => {
  const cwd = await makeTempRepo()
  const place = await planTaskWorktree({ cwd, shortId: "ab12cd3" })
  const main = await realpath(cwd)

  expect(place).toEqual({
    branch: "task/ab12cd3",
    directory: join(dirname(main), `${basename(main)}.worktrees`, "ab12cd3"),
  })
})

test("ブランチの名前として正しくなければ Error", async () => {
  const cwd = await makeTempRepo()

  expect(await planTaskWorktree({ cwd, shortId: "a b" })).toBeInstanceOf(Error)
})
