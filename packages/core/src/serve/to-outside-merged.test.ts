import { expect, test } from "bun:test"
import { toOutsideMerged } from "#/serve/to-outside-merged"

test("Issue を閉じられたら、マージ済みで error は null", () => {
  expect(toOutsideMerged("p1", true)).toEqual({
    prId: "p1",
    headSha: null,
    headMoved: false,
    result: null,
    ranCheck: false,
    merged: true,
    error: null,
  })
})

test("Issue を閉じ損ねたら、マージ済みのまま理由を error に入れる", () => {
  const served = toOutsideMerged("p1", new Error("書けない"))

  expect(served.merged).toBe(true)
  expect(served.error).toContain("書けない")
})
