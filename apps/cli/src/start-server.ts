import type { ApiContext } from "@hanko/api/types"
import { addRepo } from "@hanko/core/registry/add-repo"
import { listenApi } from "@/listen-api"
import { toFailure } from "@/output/to-failure"
import { serveLoop } from "@/serve-loop"
import { toServingMessage } from "@/output/to-serving-message"
import type { CliInput, CliResult } from "@/types"

type Props = {
  input: CliInput
  context: ApiContext
  intervalMs: number
}

/**
 * 今のリポジトリを登録し、API を待ち受けてから、止められるまで見回りを続ける。
 * 登録できない・ポートが使われているときは、見回りを始めずに失敗。
 */
export async function startServer(props: Props): Promise<CliResult> {
  const added = await addRepo({ file: props.context.reposFile, directory: props.input.cwd })

  if (added instanceof Error) {
    return toFailure(props.input.options, added)
  }

  const server = listenApi(props.context)

  if (server instanceof Error) {
    return toFailure(props.input.options, server)
  }

  const origin = `http://127.0.0.1:${props.context.port}`

  props.input.writeLog(toServingMessage(origin, props.context.webFiles))
  props.input.writeLog(`見回り: ${props.intervalMs / 1000} 秒ごと（Ctrl+C で止める）`)

  return serveLoop({ ...props, signal: null })
}
