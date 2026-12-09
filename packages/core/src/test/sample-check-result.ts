import type { CheckResult } from "#/check/types"

/** テスト用の確認の結果 */
export function sampleCheckResult(): CheckResult {
  return {
    status: "passed",
    prId: "a".repeat(32),
    headSha: "1".repeat(40),
    targetSha: "2".repeat(40),
    configTree: "3".repeat(40),
    startedAt: "2026-12-01T00:00:00.000Z",
    finishedAt: "2026-12-01T00:01:00.000Z",
    runs: [
      {
        name: "test",
        kind: "test",
        exitCode: 0,
        passed: true,
        timedOut: false,
        durationMs: 10,
        logFile: "0-test.log",
      },
    ],
    marks: { touchesTests: false, touchesCheckConfig: false, touchesScripts: false },
    message: null,
  }
}
