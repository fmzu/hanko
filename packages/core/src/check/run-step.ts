import { join } from "node:path"
import { runCommand } from "#/check/run-command"
import type { CheckRun } from "#/check/types"

type Props = {
  directory: string
  resultDir: string
  env: Record<string, string>
  name: string
  kind: CheckRun["kind"]
  command: ReadonlyArray<string>
  timeoutSeconds: number
  logFile: string
}

/** 準備か確認のコマンドを1つ流し、その結果を返す。合格は終了コード 0 のときだけ */
export async function runStep(props: Props): Promise<CheckRun> {
  const outcome = await runCommand({
    cwd: props.directory,
    command: props.command,
    logPath: join(props.resultDir, props.logFile),
    timeoutMs: props.timeoutSeconds * 1000,
    env: props.env,
  })

  return {
    name: props.name,
    kind: props.kind,
    exitCode: outcome.exitCode,
    passed: outcome.exitCode === 0,
    timedOut: outcome.timedOut,
    durationMs: outcome.durationMs,
    logFile: props.logFile,
  }
}
