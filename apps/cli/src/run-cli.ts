import { parseCliArgs } from "@/parse-cli-args"
import { runSelectedCommand } from "@/run-selected-command"
import { toFailure } from "@/output/to-failure"
import { toUsageResult } from "@/to-usage-result"
import { toVersionResult } from "@/to-version-result"
import type { CliInput, CliResult } from "@/types"

type Props = Pick<CliInput, "cwd" | "readStdin" | "writeLog" | "loadWebFiles" | "terminal"> & {
  argv: ReadonlyArray<string>
  /** 実行ファイルを作ったときのコミット。ソースから動かしているときは null */
  version: string | null
}

/** 引数を読んでコマンドを1つ動かし、結果を返す。画面へ書くのは呼ぶ側 */
export async function runCli(props: Props): Promise<CliResult> {
  const parsed = parseCliArgs(props.argv)

  if (parsed instanceof Error) {
    return toFailure({ json: props.argv.includes("--json") }, parsed)
  }

  if (parsed.options.version) {
    return toVersionResult(parsed.options, props.version)
  }

  if (parsed.options.help || parsed.positionals.length === 0) {
    return toUsageResult(parsed.options.help)
  }

  return runSelectedCommand(parsed, props)
}
