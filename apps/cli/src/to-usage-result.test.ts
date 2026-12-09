import { expect, test } from "bun:test"
import { toUsageResult } from "@/to-usage-result"
import { usageText } from "@/usage-text"

test("頼まれたら標準出力で 0、そうでなければ標準エラーで 1", () => {
  expect(toUsageResult(true)).toEqual({ exitCode: 0, stdout: usageText, stderr: "" })
  expect(toUsageResult(false)).toEqual({ exitCode: 1, stdout: "", stderr: usageText })
})
