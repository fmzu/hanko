import { toSafeJson } from "@/output/to-safe-json"
import { toSafeText } from "@/output/to-safe-text"
import type { CliOptions, CliResult, CommandView } from "@/types"

/**
 * 成功の結果を作る。`--json` なら data と注意を1つの JSON にして標準出力へ、
 * そうでなければ text を標準出力へ、注意を標準エラーへ出す（注意で出力を読む AI を混乱させないため）。
 * 注意には置き場から来た文字（ref の名前、置き場のフックの出力）が入るので、端末に出す前に無害化する。
 */
export function toSuccess(options: CliOptions, view: CommandView): CliResult {
  if (options.json) {
    return {
      exitCode: 0,
      stdout: `${toSafeJson({ ok: true, ...view.data, warnings: view.warnings })}\n`,
      stderr: "",
    }
  }

  return {
    exitCode: 0,
    stdout: `${view.text}\n`,
    stderr: view.warnings.map((warning) => `注意: ${toSafeText(warning)}\n`).join(""),
  }
}
