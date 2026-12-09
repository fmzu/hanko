import { expect, test } from "bun:test"
import { parsePushPorcelain } from "#/sync/parse-push-porcelain"

test("断られた ref と理由だけを取り出す", () => {
  const output = [
    "To /tmp/remote",
    "*\trefs/hanko/issues/a:refs/hanko/issues/a\t[new reference]",
    "!\trefs/hanko/issues/b:refs/hanko/issues/b\t[rejected] (fetch first)",
    "=\trefs/hanko/issues/c:refs/hanko/issues/c\t[up to date]",
    "Done",
  ].join("\n")

  expect(parsePushPorcelain(output)).toEqual([
    { ref: "refs/hanko/issues/b", reason: "[rejected] (fetch first)" },
  ])
})

test("断られたものが無ければ空", () => {
  expect(parsePushPorcelain("Done\n")).toEqual([])
})
