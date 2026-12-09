import { parseCliValues } from "@/parse-cli-values"
import { toCliOptions } from "@/to-cli-options"
import type { CliOptions } from "@/types"

/** コマンドの引数を、言葉の並びと指定に分ける。知らない指定があれば Error */
export function parseCliArgs(
  argv: ReadonlyArray<string>,
): { positionals: ReadonlyArray<string>; options: CliOptions } | Error {
  try {
    const parsed = parseCliValues(argv)

    return { positionals: parsed.positionals, options: toCliOptions(parsed.values) }
  } catch (error) {
    return new Error(`引数が正しくない: ${error instanceof Error ? error.message : String(error)}`)
  }
}
