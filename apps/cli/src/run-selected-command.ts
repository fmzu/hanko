import { checkInsideRepo } from "@hanko/core/git/check-inside-repo"
import { selectCommand } from "@/select-command"
import { toFailure } from "@/output/to-failure"
import type { CliInput, CliOptions, CliResult } from "@/types"

type Parsed = {
  positionals: ReadonlyArray<string>
  options: CliOptions
}

type Context = Pick<CliInput, "cwd" | "readStdin" | "writeLog" | "loadWebFiles" | "terminal">

/** 打たれた言葉からコマンドを選び、リポジトリの中で動かしていることを確かめてから動かす */
export async function runSelectedCommand(parsed: Parsed, context: Context): Promise<CliResult> {
  const selected = selectCommand(parsed.positionals, parsed.options)

  if (selected instanceof Error) {
    return toFailure(parsed.options, selected)
  }

  const inside = await checkInsideRepo(context.cwd)

  if (inside instanceof Error) {
    return toFailure(parsed.options, inside)
  }

  return selected.spec.run({
    cwd: context.cwd,
    positionals: selected.rest,
    options: parsed.options,
    readStdin: context.readStdin,
    writeLog: context.writeLog,
    loadWebFiles: context.loadWebFiles,
    terminal: context.terminal,
  })
}
