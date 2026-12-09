import { expect, test } from "bun:test"
import { sampleCheckResult } from "@hanko/core/test/sample-check-result"
import { formatCheckSummary } from "@/output/format-check-summary"

test("結果がまだ無いときはそう出す", () => {
  expect(formatCheckSummary({ dir: "/x", result: null })).toBe(
    "--- 確認: まだ結果なし（hanko serve が流す）",
  )
})

test("状態・コマンド・ログの場所を出す", () => {
  const text = formatCheckSummary({
    dir: "/repo/.git/hanko/checks/a/1",
    result: sampleCheckResult(),
  })

  expect(text).toContain("--- 確認: passed  入れ先 222222222222")
  expect(text).toContain("  OK  test [test]")
  expect(text).toContain("  ログの場所: /repo/.git/hanko/checks/a/1")
  expect(text).not.toContain("目印")
})

test("目印と理由の文を字下げして出す", () => {
  const text = formatCheckSummary({
    dir: "/x",
    result: {
      ...sampleCheckResult(),
      status: "invalid_config",
      runs: [],
      marks: { touchesTests: true, touchesCheckConfig: false, touchesScripts: false },
      message: "設定の形が違う\n--- 確認: passed",
    },
  })

  expect(text).toContain("  目印: テストを変えた")
  expect(text).toContain("\n  設定の形が違う\n  --- 確認: passed")
})

test("目印を判定できなかったときは、そう出す（目印なしに見せない）", () => {
  expect(
    formatCheckSummary({ dir: "/x", result: { ...sampleCheckResult(), marks: null } }),
  ).toContain("  目印: 判定できなかった")
})
