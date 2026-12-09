import { toSuccess } from "@/output/to-success"
import type { CliOptions, CliResult } from "@/types"

/** `hanko --version` の結果。version は実行ファイルを作ったときのコミット。ソースから動かしているときは null */
export function toVersionResult(options: CliOptions, version: string | null): CliResult {
  if (version === null) {
    return toSuccess(options, {
      data: { version: null },
      text: "hanko（ソースから動かしている）",
      warnings: [],
    })
  }

  return toSuccess(options, { data: { version }, text: `hanko ${version}`, warnings: [] })
}
