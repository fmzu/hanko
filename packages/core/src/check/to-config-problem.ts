import type { CheckResult } from "#/check/types"

/** 入れ先に設定が無い（null）・形が違う（Error）ときの、終わった結果（流すものが無いので） */
export function toConfigProblem(base: CheckResult, config: null | Error): CheckResult {
  if (config === null) {
    return {
      ...base,
      status: "no_config",
      finishedAt: base.startedAt,
      message: "入れ先のブランチに .hanko/checks.json が無い",
    }
  }

  return { ...base, status: "invalid_config", finishedAt: base.startedAt, message: config.message }
}
