import { toSafeJson } from "@/output/to-safe-json"
import { toSafeText } from "@/output/to-safe-text"
import type { CliOptions, CliResult } from "@/types"

/**
 * 失敗の結果を作る。終了コードは 1。`--json` なら理由も JSON で標準出力へ出す。
 * 理由には git や置き場が出した文字が入るので、端末に出す前に無害化する。
 */
export function toFailure(options: Pick<CliOptions, "json">, error: Error): CliResult {
  if (options.json) {
    return {
      exitCode: 1,
      stdout: `${toSafeJson({ ok: false, error: error.message })}\n`,
      stderr: "",
    }
  }

  return { exitCode: 1, stdout: "", stderr: `エラー: ${toSafeText(error.message)}\n` }
}
