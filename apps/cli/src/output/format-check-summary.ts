import type { PrCheck } from "@hanko/core/check/types"
import { formatCheckMarks } from "@/output/format-check-marks"
import { formatCheckRun } from "@/output/format-check-run"
import { indentText } from "@/output/indent-text"
import { toOneLine } from "@/output/to-one-line"

/** PR の今の head に対する確認の結果を、見出しと字下げした行にする */
export function formatCheckSummary(check: PrCheck): string {
  const checkResult = check.result

  if (checkResult === null) {
    return "--- 確認: まだ結果なし（hanko serve が流す）"
  }

  const lines = [
    `--- 確認: ${checkResult.status}  入れ先 ${checkResult.targetSha.slice(0, 12)}`,
    ...checkResult.runs.map(formatCheckRun),
    checkResult.marks === null
      ? "  目印: 判定できなかった（入れ先と共通の祖先が無いなど。差分を自分で見ること）"
      : formatCheckMarks(checkResult.marks),
    checkResult.message === null ? null : indentText(checkResult.message),
    toOneLine(`  ログの場所: ${check.dir}`),
  ]

  return lines.filter((line) => line !== null).join("\n")
}
