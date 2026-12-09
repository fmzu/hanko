import { spawnCheckCommand } from "#/check/spawn-check-command"
import { waitCommand } from "#/check/wait-command"
import { closeSync, openSync, writeSync } from "node:fs"

type Props = {
  cwd: string
  command: ReadonlyArray<string>
  logPath: string
  timeoutMs: number
  env: Record<string, string>
}

type CommandOutcome = {
  exitCode: number | null
  timedOut: boolean
  durationMs: number
}

/**
 * 確認のコマンドを1つ流し、標準出力と標準エラーをログのファイルに書く（シェルは通さない）。
 * 時間切れなら（孫のプロセスまで）止めて timedOut にする。起動できなければ理由をログに書き、exitCode は null。
 */
export async function runCommand(props: Props): Promise<CommandOutcome> {
  const startedAt = performance.now()
  // 流し直したときに前回の途中のログと混ざらないよう、書き直す
  const log = openSync(props.logPath, "w")

  try {
    const child = spawnCheckCommand(props, log)
    const waited = await waitCommand(child, props.timeoutMs)

    return { ...waited, durationMs: performance.now() - startedAt }
  } catch (error) {
    writeSync(log, `\n[hanko] コマンドを起動できない: ${String(error)}\n`)

    return { exitCode: null, timedOut: false, durationMs: performance.now() - startedAt }
  } finally {
    closeSync(log)
  }
}
