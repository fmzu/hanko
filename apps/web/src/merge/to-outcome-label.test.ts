import { expect, test } from "bun:test"
import { toOutcomeLabel } from "@/merge/to-outcome-label"

test("結果を言葉にし、理由と注意を付ける", () => {
  const base = { prId: "a", mergeSha: null, reason: null, warning: null }

  expect(toOutcomeLabel({ ...base, status: "merged", mergeSha: "1" })).toBe("入った")
  expect(toOutcomeLabel({ ...base, status: "stopped", reason: "衝突" })).toBe("止めた: 衝突")
  expect(toOutcomeLabel({ ...base, status: "merged", warning: "Issue を閉じられない" })).toBe(
    "入った: Issue を閉じられない",
  )
})

test("まだ決まっていなければ待っている", () => {
  expect(toOutcomeLabel(null)).toBe("待っている")
})
