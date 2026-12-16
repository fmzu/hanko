import type { MergeReport } from "@hanko/core/merge/types"
import { toSafeJson } from "@/output/to-safe-json"
import type { CliOptions, CliResult } from "@/types"

/**
 * マージの結果を作る。途中の様子は端末へ出し終わっているので、`--json` でなければ何も足さない。
 * 1件でも止めたものがあれば終了コードは 1。
 */
export function toMergeResult(options: Pick<CliOptions, "json">, report: MergeReport): CliResult {
  const exitCode = report.outcomes.some((outcome) => outcome.status === "stopped") ? 1 : 0

  if (!options.json) {
    return { exitCode, stdout: "", stderr: "" }
  }

  const body = { ok: exitCode === 0, outcomes: report.outcomes, warnings: report.warnings }

  return { exitCode, stdout: `${toSafeJson(body)}\n`, stderr: "" }
}
