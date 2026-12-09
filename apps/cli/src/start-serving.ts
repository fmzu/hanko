import { getReposFile } from "@hanko/core/registry/get-repos-file"
import { toFailure } from "@/output/to-failure"
import { startServer } from "@/start-server"
import type { CliInput, CliResult } from "@/types"

type Props = {
  input: CliInput
  intervalMs: number
  port: number
}

/** 登録の設定ファイルを決め、API と画面を待ち受けて、登録した全部のリポジトリを見回り続ける */
export async function startServing(props: Props): Promise<CliResult> {
  const reposFile = getReposFile({ env: process.env, platform: process.platform })

  if (reposFile instanceof Error) {
    return toFailure(props.input.options, reposFile)
  }

  const webFiles = await props.input.loadWebFiles()
  const context = { webFiles, port: props.port, reposFile, locks: new Map(), jobs: new Map() }

  return startServer({ input: props.input, context, intervalMs: props.intervalMs })
}
