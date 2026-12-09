import { usageText } from "@/usage-text"
import type { CliResult } from "@/types"

/** 使い方を出す結果。頼まれて出すとき（--help）は標準出力で 0、コマンドが無いときは標準エラーで 1 */
export function toUsageResult(isRequested: boolean): CliResult {
  if (isRequested) {
    return { exitCode: 0, stdout: usageText, stderr: "" }
  }

  return { exitCode: 1, stdout: "", stderr: usageText }
}
