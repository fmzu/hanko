import { expect, test } from "bun:test"
import { unquoteGitPath } from "@/diff/unquote-git-path"

test("8進のバイトで出た日本語のパスを戻す", () => {
  expect(unquoteGitPath('"a/\\346\\227\\245\\346\\234\\254.txt"')).toBe("a/日本.txt")
})

test("引用符・タブ・\\ を戻し、囲まれていなければそのまま", () => {
  expect(unquoteGitPath('"a/x\\"y\\tz\\\\w"')).toBe('a/x"y\tz\\w')
  expect(unquoteGitPath("a/plain.txt")).toBe("a/plain.txt")
})
