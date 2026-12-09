import type { ApiContext } from "@hanko/api/types"
import { serveRegisteredRepos } from "@/serve-registered-repos"
import type { CliInput, CliResult } from "@/types"

type Props = {
  input: CliInput
  context: ApiContext
  intervalMs: number
  signal: AbortSignal | null
}

/**
 * 止められるまで、登録した全部のリポジトリの見回りを続ける（Ctrl+C か signal で止める）。失敗しても止めず、理由を出して次を待つ。
 * 終わりの決まっていない繰り返しなので、ここだけ while で回す（for-of で回す並びが無いため）。
 */
export async function serveLoop(props: Props): Promise<CliResult> {
  while (props.signal === null || !props.signal.aborted) {
    const lines = await serveRegisteredRepos(props.context).catch((error) => [
      `エラー: 見回りの途中で止まった: ${String(error)}`,
    ])

    for (const line of lines) {
      props.input.writeLog(`[${new Date().toISOString()}] ${line}`)
    }

    await Bun.sleep(props.intervalMs)
  }

  return { exitCode: 0, stdout: "", stderr: "" }
}
