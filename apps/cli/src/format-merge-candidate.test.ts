import { expect, test } from "bun:test"
import { samplePr } from "@hanko/core/test/sample-pr"
import { formatMergeCandidate } from "@/format-merge-candidate"

test("短い ID・題・元 → 入れ先・確認の結果を1行で出す", () => {
  const pr = { ...samplePr({}), title: "直す", sourceBranch: "fix", targetBranch: "main" }

  expect(formatMergeCandidate({ pr, shortId: "abcd", problems: [] })).toBe(
    "abcd  直す  fix → main  確認: 問題なし",
  )
})

test("マージできない理由があれば出す", () => {
  const problems = [
    { kind: "failed", message: "test が落ちた" },
    { kind: "conflict", message: "衝突\nする" },
  ] as const

  expect(formatMergeCandidate({ pr: samplePr({}), shortId: "abcd", problems })).toContain(
    "確認: マージできない（test が落ちた / 衝突 する）",
  )
})
