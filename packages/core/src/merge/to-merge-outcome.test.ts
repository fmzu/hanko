import { expect, test } from "bun:test"
import { toMergeOutcome } from "#/merge/to-merge-outcome"

test("入った・止めた・試していないを分ける", () => {
  expect(toMergeOutcome("a", { mergeSha: "1".repeat(40), warning: "閉じられない" })).toEqual({
    prId: "a",
    status: "merged",
    mergeSha: "1".repeat(40),
    reason: null,
    warning: "閉じられない",
  })
  expect(toMergeOutcome("a", new Error("衝突"))).toMatchObject({
    status: "stopped",
    reason: "衝突",
  })
  expect(toMergeOutcome("a", null)).toMatchObject({ status: "skipped", mergeSha: null })
})
