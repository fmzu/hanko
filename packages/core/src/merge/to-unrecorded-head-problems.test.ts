import { expect, test } from "bun:test"
import { toUnrecordedHeadProblems } from "#/merge/to-unrecorded-head-problems"

test("記録した head と同じなら、理由は無い", () => {
  expect(toUnrecordedHeadProblems("a", "a")).toEqual([])
})

test("違えば、見回りを待つ理由を返す", () => {
  expect(toUnrecordedHeadProblems("b", "a")).toEqual([
    { kind: "waiting", message: "head の動きをまだ記録していない（見回りを待つ）" },
  ])
})
