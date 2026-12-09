import { getResultDir } from "#/check/get-result-dir"
import { readCheckResult } from "#/check/read-check-result"
import type { PrCheck } from "#/check/types"

type Props = {
  cwd: string
  prId: string
  headSha: string
}

/** PR の head 1つ分の確認の結果を読む（読むだけ。流すのは serve） */
export async function readPrCheck(props: Props): Promise<PrCheck | Error> {
  const dir = await getResultDir(props)

  if (dir instanceof Error) {
    return dir
  }

  return { dir, result: await readCheckResult(dir) }
}
