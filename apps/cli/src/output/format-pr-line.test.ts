import { expect, test } from "bun:test"
import { formatPrLine } from "@/output/format-pr-line"
import { samplePr } from "@hanko/core/test/sample-pr"

test("短い ID・ブランチ・題・数を1行にする", () => {
  expect(formatPrLine(samplePr({ title: "直す" }), "bbbbbbb")).toBe(
    "bbbbbbb  feature → main  直す  (レビュー 0・コメント 0)",
  )
})

test("題の改行と制御文字で行を壊さない", () => {
  expect(formatPrLine(samplePr({ title: "一\n二\u001b" }), "bbbbbbb")).toContain("一 二\\u001b")
})

test("開いていない PR は状態を出す", () => {
  expect(formatPrLine(samplePr({ state: "merged" }), "abcd")).toContain(
    "abcd  [merged]  feature → main",
  )
  expect(formatPrLine(samplePr({}), "abcd")).toContain("abcd  feature → main")
})
