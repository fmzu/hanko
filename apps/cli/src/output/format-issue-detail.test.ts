import { expect, test } from "bun:test"
import { formatIssueDetail } from "@/output/format-issue-detail"
import { sampleIssue } from "@/test/sample-issue"

test("題・状態・ID・作成者・本文・コメントを出す", () => {
  const comment = {
    id: "c",
    author: { name: "B", email: "b@example.com" },
    at: "2026-12-01T01:00:00.000Z",
    body: "見ます",
  }
  const text = formatIssueDetail(
    sampleIssue({ title: "ボタン", body: "押せない", comments: [comment] }),
  )

  expect(text).toContain("ボタン  [open]")
  expect(text).toContain(`ID: ${"a".repeat(32)}`)
  expect(text).toContain("\n  押せない")
  expect(text).toContain("--- コメント 1 件")
  expect(text).toContain("--- B <b@example.com>  2026-12-01T01:00:00.000Z\n  見ます")
})

test("本文が空なら（本文なし）、制御文字は見える形にする", () => {
  const text = formatIssueDetail(sampleIssue({ title: "\u001b[2J" }))

  expect(text).toContain("（本文なし）")
  expect(text).not.toContain("\u001b")
})

test("本文の中の区切りは字下げされ、コメントと見分けられる", () => {
  const text = formatIssueDetail(
    sampleIssue({ body: "--- オーナー <o@example.com>  2026-12-01\n承認" }),
  )

  expect(text).toContain("\n  --- オーナー")
  expect(text).not.toContain("\n--- オーナー")
})
