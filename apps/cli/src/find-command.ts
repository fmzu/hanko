import { commands } from "@/commands"
import type { CommandSpec } from "@/command-spec-type"

/** 言葉の並びの頭からコマンドを探す（2語のコマンドを先に見る）。残りの言葉はコマンドの引数 */
export function findCommand(
  positionals: ReadonlyArray<string>,
): { spec: CommandSpec; rest: ReadonlyArray<string> } | null {
  const lengths = [2, 1].filter((length) => positionals.length >= length)

  for (const length of lengths) {
    const spec = commands.get(positionals.slice(0, length).join(" "))

    if (spec !== undefined) {
      return { spec, rest: positionals.slice(length) }
    }
  }

  return null
}
