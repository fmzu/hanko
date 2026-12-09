import { readCheckConfig } from "#/check/read-check-config"
import { readCheckPlace } from "#/check/read-check-place"
import { startCheckResult } from "#/check/start-check-result"
import { toConfigProblem } from "#/check/to-config-problem"
import type { PreparedCheck } from "#/check/types"
import type { Pr } from "#/pr/types"

type Props = {
  cwd: string
  remote: string
  pr: Pr
  headSha: string
}

/**
 * 確認を流す前の準備。入れ先の今の先頭（置き場から受け取ったもの）を決め、その時点の設定と目印を読む。
 * 返す結果は running。設定が無い・形が違うときは、流すものが無いので終わった結果にして config を null で返す。
 */
export async function prepareCheck(props: Props): Promise<PreparedCheck | Error> {
  const place = await readCheckPlace(props)

  if (place instanceof Error) {
    return place
  }

  const started = await startCheckResult({
    ...props,
    prId: props.pr.id,
    targetSha: place.targetSha,
  })

  if (started instanceof Error) {
    return started
  }

  const config = await readCheckConfig({ cwd: props.cwd, targetSha: place.targetSha })

  if (config === null || config instanceof Error) {
    return { resultDir: place.resultDir, config: null, result: toConfigProblem(started, config) }
  }

  return { resultDir: place.resultDir, config, result: started }
}
