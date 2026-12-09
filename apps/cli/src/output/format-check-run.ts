import type { CheckRun } from "@hanko/core/check/types"
import { toOneLine } from "@/output/to-one-line"

/** 流したコマンド1つを1行にする。名前は入れ先の設定から来るので1行に直す */
export function formatCheckRun(run: CheckRun): string {
  const verdict = run.passed ? "OK  " : "NG  "
  const exit = run.timedOut ? "時間切れ" : `終了コード ${run.exitCode ?? "なし"}`
  const seconds = (run.durationMs / 1000).toFixed(1)

  return toOneLine(
    `  ${verdict}${run.name} [${run.kind}]  ${exit}  ${seconds} 秒  ログ ${run.logFile}`,
  )
}
