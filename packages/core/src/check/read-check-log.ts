import { join } from "node:path"
import { readPrCheck } from "#/check/read-pr-check"

type Props = {
  cwd: string
  prId: string
  headSha: string
  logFile: string
}

/** 確認のコマンド1つのログを読む。結果に載っているログの名前だけ読む（ほかの場所のファイルを読ませない） */
export async function readCheckLog(props: Props): Promise<string | Error> {
  const check = await readPrCheck(props)

  if (check instanceof Error) {
    return check
  }

  if (!check.result?.runs.some((run) => run.logFile === props.logFile)) {
    return new Error(`確認の結果に無いログ: ${props.logFile}`)
  }

  return Bun.file(join(check.dir, props.logFile))
    .text()
    .catch((error) => new Error(`ログを読めない: ${String(error)}`))
}
