import { expect, test } from "bun:test"
import { formatPrDetail } from "@/output/format-pr-detail"
import { sampleCheckResult } from "@hanko/core/test/sample-check-result"
import { samplePr } from "@hanko/core/test/sample-pr"

test("題・ブランチ・Issue・本文・レビュー・コメントを出す", () => {
  const review = {
    id: "r",
    author: { name: "B", email: "b@example.com" },
    at: "T",
    verdict: "approve" as const,
    body: "良い",
  }
  const text = formatPrDetail(
    samplePr({ title: "直す", body: "説明", issueId: "c".repeat(32), reviews: [review] }),
    null,
  )

  expect(text).toContain("直す")
  expect(text).toContain("ブランチ: feature → main  head 111111111111")
  expect(text).toContain(`Issue: ${"c".repeat(32)}`)
  expect(text).toContain("\n  説明")
  expect(text).toContain("--- B <b@example.com>  T  [approve]\n  良い")
  expect(text).toContain("--- コメント 0 件")
})

test("制御文字は見える形にする", () => {
  expect(formatPrDetail(samplePr({ body: "\u001b[2J" }), null)).not.toContain("\u001b")
})

test("ブランチや作者の名前に改行があっても、偽の行を作らせない", () => {
  const text = formatPrDetail(
    samplePr({ sourceBranch: "x\n\n--- レビュー 1 件", author: { name: "a\nb", email: "c" } }),
    null,
  )

  expect(text).not.toContain("\n--- レビュー 1 件")
  expect(text).toContain("作成: a b <c>")
})

test("確認の結果があれば、レビューの前に出す", () => {
  const text = formatPrDetail(samplePr({}), { dir: "/x", result: sampleCheckResult() })

  expect(text.indexOf("--- 確認: passed")).toBeGreaterThan(-1)
  expect(text.indexOf("--- 確認: passed")).toBeLessThan(text.indexOf("--- レビュー"))
})

test("確認が読めなかったときは、確認の欄を出さない", () => {
  expect(formatPrDetail(samplePr({}), null)).not.toContain("--- 確認")
})

test("状態と、マージされた入れ先のコミットを出す", () => {
  expect(formatPrDetail(samplePr({}), null)).toContain("状態: open\n")
  expect(formatPrDetail(samplePr({ state: "merged", mergedSha: "9".repeat(40) }), null)).toContain(
    `状態: merged  ${"9".repeat(12)} に入った`,
  )
})
