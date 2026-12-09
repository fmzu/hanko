import { expect, test } from "bun:test"
import { splitHeaderPaths } from "@/diff/split-header-paths"

test("引用符で囲まれたパスを1つの塊として分ける", () => {
  expect(
    splitHeaderPaths('diff --git "a/\\346\\227\\245 b.png" "b/\\346\\227\\245 b.png"'),
  ).toEqual({
    old: '"a/\\346\\227\\245 b.png"',
    new: '"b/\\346\\227\\245 b.png"',
  })
})

test("囲まれていなければ真ん中で分ける（パスに ' b/' が入っていても）", () => {
  expect(splitHeaderPaths("diff --git a/x b/y.png b/x b/y.png")).toEqual({
    old: "a/x b/y.png",
    new: "b/x b/y.png",
  })
  expect(splitHeaderPaths("diff --git a/logo.png b/logo.png")).toEqual({
    old: "a/logo.png",
    new: "b/logo.png",
  })
})
