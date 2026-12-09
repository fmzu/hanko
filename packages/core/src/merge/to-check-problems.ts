import type { CheckResult } from "#/check/types"
import type { MergeProblem } from "#/merge/types"

/** 合格でない確認の結果を、理由にする（確認中は待てば変わる。ほかは確認に落ちた扱い） */
const failedReasons: Record<Exclude<CheckResult["status"], "passed">, MergeProblem> = {
  running: { kind: "waiting", message: "確認が終わっていない（確認中）" },
  failed: { kind: "failed", message: "確認に通っていない（不合格）" },
  error: { kind: "failed", message: "確認を流せなかった" },
  no_config: { kind: "failed", message: "入れ先に確認の設定（.hanko/checks.json）が無い" },
  invalid_config: {
    kind: "failed",
    message: "入れ先の確認の設定（.hanko/checks.json）が正しくない",
  },
}

/**
 * 確認の結果から、まだマージできない理由を並べる。全部の確認が合格（passed）で、入れ先の設定が変わっていないときだけ空。
 * 設定が無い（no_config）PR も承認できない（確認を1つも通っていないものを、確認済みとして入れないため）。
 */
export function toCheckProblems(
  result: CheckResult | null,
  stale: boolean,
): ReadonlyArray<MergeProblem> {
  if (result === null) {
    return [{ kind: "waiting", message: "確認がまだ流れていない（serve の見回りを待つ）" }]
  }

  if (result.status !== "passed") {
    return [failedReasons[result.status]]
  }

  if (stale) {
    return [
      {
        kind: "waiting",
        message: "入れ先の確認の設定（.hanko/）が変わった（次の見回りで流し直すのを待つ）",
      },
    ]
  }

  return []
}
