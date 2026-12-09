import { expect, test } from "bun:test"
import { formatIssueLine } from "@/output/format-issue-line"
import { sampleIssue } from "@/test/sample-issue"

test("短い ID・状態・題・コメント数を1行にする", () => {
  expect(formatIssueLine(sampleIssue({ title: "ボタン" }), "aaaaaaa")).toBe(
    "aaaaaaa  open    ボタン  (コメント 0)",
  )
  expect(formatIssueLine(sampleIssue({ isClosed: true }), "aaaaaaa")).toBe(
    "aaaaaaa  closed  題  (コメント 0)",
  )
})

test("題の改行と制御文字で行を壊さない", () => {
  expect(formatIssueLine(sampleIssue({ title: "一\n二\u001b" }), "aaaaaaa")).toBe(
    "aaaaaaa  open    一 二\\u001b  (コメント 0)",
  )
})
