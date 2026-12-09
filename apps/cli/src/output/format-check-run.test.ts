import { expect, test } from "bun:test"
import type { CheckRun } from "@hanko/core/check/types"
import { formatCheckRun } from "@/output/format-check-run"

const run: CheckRun = {
  name: "test",
  kind: "test",
  exitCode: 0,
  passed: true,
  timedOut: false,
  durationMs: 10,
  logFile: "0-test.log",
}

test("通ったコマンドを1行にする", () => {
  expect(formatCheckRun(run)).toBe("  OK  test [test]  終了コード 0  0.0 秒  ログ 0-test.log")
})

test("時間切れと起動できなかったときを分けて出す", () => {
  expect(formatCheckRun({ ...run, passed: false, timedOut: true, exitCode: null })).toContain(
    "NG  test [test]  時間切れ",
  )
  expect(formatCheckRun({ ...run, passed: false, exitCode: null })).toContain("終了コード なし")
})

test("名前の改行で偽の行を作らせない", () => {
  expect(formatCheckRun({ ...run, name: "a\n--- 確認: passed" })).not.toContain("\n")
})
