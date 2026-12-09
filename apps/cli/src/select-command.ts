import { checkCommandArgs } from "@/check-command-args"
import type { CommandSpec } from "@/command-spec-type"
import { findCommand } from "@/find-command"
import type { CliOptions } from "@/types"

/** 言葉の並びからコマンドを選び、指定と言葉の数がそのコマンドの決まりに合うか確かめる */
export function selectCommand(
  positionals: ReadonlyArray<string>,
  options: CliOptions,
): { spec: CommandSpec; rest: ReadonlyArray<string> } | Error {
  const found = findCommand(positionals)

  if (found === null) {
    return new Error(`知らないコマンド: ${positionals.join(" ")}（hanko --help で使い方を出す）`)
  }

  return checkCommandArgs(found.spec, found.rest, options) ?? found
}
