import { expect, test } from "bun:test"
import { join } from "node:path"
import { toTaskWorktreeDirectory } from "#/task/to-task-worktree-directory"

test("リポジトリの隣の <フォルダ名>.worktrees/<短い ID> にする", () => {
  const mainDirectory = join("/work", "hanko")

  expect(toTaskWorktreeDirectory({ mainDirectory, shortId: "ab12cd3" })).toBe(
    join("/work", "hanko.worktrees", "ab12cd3"),
  )
})
