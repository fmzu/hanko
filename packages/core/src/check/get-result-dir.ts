import { join } from "node:path"
import { getChecksDir } from "#/check/get-checks-dir"

type Props = {
  cwd: string
  prId: string
  headSha: string
}

/** PR の head 1つ分の結果とログを置くフォルダ（`<.git>/hanko/checks/<PR の ID>/<head SHA>`） */
export async function getResultDir(props: Props): Promise<string | Error> {
  const checksDir = await getChecksDir(props.cwd)

  if (checksDir instanceof Error) {
    return checksDir
  }

  if (
    !/^[0-9a-f]{32}$/.test(props.prId) ||
    !/^(?:[0-9a-f]{40}|[0-9a-f]{64})$/.test(props.headSha)
  ) {
    return new Error(`結果の場所に使えない ID か SHA: ${props.prId} ${props.headSha}`)
  }

  return join(checksDir, props.prId, props.headSha)
}
