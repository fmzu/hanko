import { expect, test } from "bun:test"
import type { CheckRun } from "@hanko/core/check/types"
import { toRunLabel } from "@/pr/to-run-label"

const passed: CheckRun = {
  name: "test",
  kind: "test",
  exitCode: 0,
  passed: true,
  timedOut: false,
  durationMs: 10,
  logFile: "0-test.log",
}

test("合格・時間切れ・不合格を分ける", () => {
  const failed = { ...passed, exitCode: 1, passed: false }

  expect(toRunLabel(passed)).toBe("合格")
  expect(toRunLabel({ ...failed, exitCode: null, timedOut: true })).toBe("時間切れ")
  expect(toRunLabel(failed)).toBe("不合格")
})
