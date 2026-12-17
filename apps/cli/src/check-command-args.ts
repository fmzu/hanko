import type { CommandSpec } from "@/command-spec-type"
import type { CliOptions } from "@/types"

/** コマンドごとに使うかどうかが違う指定と、打つときの名前 */
const optionNames: ReadonlyArray<[keyof CliOptions, string]> = [
  ["title", "--title"],
  ["body", "--body"],
  ["bodyFile", "--body-file"],
  ["all", "--all"],
  ["remote", "--remote"],
  ["source", "--source"],
  ["target", "--target"],
  ["issue", "--issue"],
  ["verdict", "--verdict"],
  ["interval", "--interval"],
  ["port", "--port"],
  ["once", "--once"],
]

/** コマンドに、使わない指定や、余った・足りない言葉が無いか確かめる。問題なければ null */
export function checkCommandArgs(
  spec: CommandSpec,
  rest: ReadonlyArray<string>,
  options: CliOptions,
): Error | null {
  const unused = optionNames.filter(
    (entry) =>
      !spec.options.includes(entry[0]) && options[entry[0]] !== null && options[entry[0]] !== false,
  )

  if (unused.length > 0) {
    return new Error(`このコマンドでは使えない指定: ${unused.map((entry) => entry[1]).join(", ")}`)
  }

  if (spec.positionals !== null && rest.length !== spec.positionals) {
    return new Error(
      `言葉の数が違う（${spec.positionals} 個のところ ${rest.length} 個）: ${rest.join(" ")}`,
    )
  }

  return null
}
