import { getResultDir } from "#/check/get-result-dir"
import { startCheckResult } from "#/check/start-check-result"
import type { CheckResult } from "#/check/types"
import { writeCheckResult } from "#/check/write-check-result"

type Props = {
  cwd: string
  prId: string
  mergeSha: string
  targetSha: string
}

/**
 * マージのコミットの確認を始める。結果の場所（`<.git>/hanko/checks/<PR>/<マージのコミット>/`）に running を先に書く
 * （結果のフォルダができ、途中で止まっても流し終えていないと分かる）。結果の場所と running の結果を返す。
 */
export async function startMergeTests(
  props: Props,
): Promise<{ resultDir: string; started: CheckResult } | Error> {
  const at = { cwd: props.cwd, prId: props.prId, headSha: props.mergeSha }
  const resultDir = await getResultDir(at)
  const started = await startCheckResult({ ...at, targetSha: props.targetSha })

  if (resultDir instanceof Error) {
    return resultDir
  }

  if (started instanceof Error) {
    return started
  }

  const written = await writeCheckResult(resultDir, started)

  if (written instanceof Error) {
    return written
  }

  return { resultDir, started }
}
