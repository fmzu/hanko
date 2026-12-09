import type { CheckConfig, CheckResult, CheckRun } from "#/check/types"

/**
 * 流し終えた結果を作る。合格は、準備と確認が全部流れて全部 0 で終わったときだけ
 * （準備で止まって確認が流れなかったときは不合格）。worktree を作れなかったとき（Error）は error にして、流し直させる。
 */
export function toFinishedResult(
  result: CheckResult,
  runs: ReadonlyArray<CheckRun> | Error,
  config: CheckConfig,
): CheckResult {
  const finishedAt = new Date().toISOString()

  if (runs instanceof Error) {
    return {
      ...result,
      status: "error",
      finishedAt,
      message: `確認を流せなかった: ${runs.message}`,
    }
  }

  const isComplete = runs.length === config.setup.length + config.checks.length

  return {
    ...result,
    status: isComplete && runs.every((run) => run.passed) ? "passed" : "failed",
    finishedAt,
    runs: Array.from(runs),
  }
}
