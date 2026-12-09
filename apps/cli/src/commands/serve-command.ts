import { exitOnSignals } from "@/exit-on-signals"
import { toFailure } from "@/output/to-failure"
import { parseInterval } from "@/parse-interval"
import { parsePort } from "@/parse-port"
import { serveOnceCommand } from "@/serve-once-command"
import { startServing } from "@/start-serving"
import type { CliInput, CliResult } from "@/types"

/**
 * `hanko serve [--interval <秒>] [--port <番号>] [--once]`。今のリポジトリを登録し、API を待ち受け、登録した全部のリポジトリを見回る。
 * --once は今のリポジトリを1回だけ見回って結果を返す（試すときや、定期実行の仕組みから呼ぶとき用。待ち受けない）。
 * どちらでも、途中で止められたら流している確認のコマンドを止めてから終わる。
 */
export async function serveCommand(input: CliInput): Promise<CliResult> {
  const intervalMs = parseInterval(input.options.interval)
  const port = parsePort(input.options.port)

  if (intervalMs instanceof Error) {
    return toFailure(input.options, intervalMs)
  }

  if (port instanceof Error) {
    return toFailure(input.options, port)
  }

  exitOnSignals()

  if (input.options.once) {
    return serveOnceCommand(input)
  }

  return startServing({ input, intervalMs, port })
}
