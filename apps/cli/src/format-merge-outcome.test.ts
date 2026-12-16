import { expect, test } from "bun:test"
import { formatMergeOutcome } from "@/format-merge-outcome"

const base = {
  prId: "a",
  status: "merged",
  mergeSha: "1234567890",
  reason: null,
  warning: null,
} as const

test("入った・止めた・試さなかったを1行で出す", () => {
  expect(formatMergeOutcome(base, "abcd")).toBe("abcd  マージした（1234567）\n")
  expect(formatMergeOutcome({ ...base, status: "stopped", reason: "衝突\nした" }, "abcd")).toBe(
    "abcd  止めた: 衝突 した\n",
  )
  expect(formatMergeOutcome({ ...base, status: "skipped" }, "abcd")).toContain("試さなかった")
})

test("記録で困ったときは注意の行を足す", () => {
  expect(formatMergeOutcome({ ...base, warning: "閉じられない" }, "abcd")).toBe(
    "abcd  マージした（1234567）\n注意: abcd  閉じられない\n",
  )
})
