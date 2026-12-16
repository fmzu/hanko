import { expect, test } from "bun:test"
import { parseWorktreeList } from "#/task/parse-worktree-list"

test("worktree ごとの場所とブランチを読む（先頭は元のリポジトリ）", () => {
  const output = [
    "worktree /work/repo\0HEAD aaaa\0branch refs/heads/main\0\0",
    "worktree /work/repo.worktrees/ab12\0HEAD bbbb\0branch refs/heads/task/ab12\0\0",
  ].join("")

  expect(parseWorktreeList(output)).toEqual([
    { directory: "/work/repo", branch: "main" },
    { directory: "/work/repo.worktrees/ab12", branch: "task/ab12" },
  ])
})

test("ブランチの上にいない worktree の branch は null", () => {
  expect(parseWorktreeList("worktree /work/x\0HEAD aaaa\0detached\0\0")).toEqual([
    { directory: "/work/x", branch: null },
  ])
})

test("改行を含む場所もそのまま読む", () => {
  expect(parseWorktreeList("worktree /work/a\nb\0HEAD aaaa\0branch refs/heads/main\0\0")).toEqual([
    { directory: "/work/a\nb", branch: "main" },
  ])
})

test("空の出力は空の並び", () => {
  expect(parseWorktreeList("")).toEqual([])
})
