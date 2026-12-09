import { checkPrHead } from "#/check/check-pr-head"
import { getConfigTree } from "#/check/get-config-tree"
import { readPrCheck } from "#/check/read-pr-check"
import type { CheckResult } from "#/check/types"
import type { Pr } from "#/pr/types"
import { needsCheck } from "#/serve/needs-check"

type Props = {
  cwd: string
  remote: string
  pr: Pr
  headSha: string
  targetSha: string
}

/**
 * この head の確認の結果を返す。まだ流していない・入れ先の設定が変わったなど（needsCheck）なら流してから返す。
 */
export async function ensureCheckResult(
  props: Props,
): Promise<{ result: CheckResult; ranCheck: boolean } | Error> {
  const existing = await readPrCheck({ cwd: props.cwd, prId: props.pr.id, headSha: props.headSha })
  const configTree = await getConfigTree({ cwd: props.cwd, targetSha: props.targetSha })

  if (existing instanceof Error) {
    return existing
  }

  if (configTree instanceof Error) {
    return configTree
  }

  if (existing.result !== null && !needsCheck(existing.result, configTree)) {
    return { result: existing.result, ranCheck: false }
  }

  const checked = await checkPrHead(props)

  if (checked instanceof Error) {
    return checked
  }

  return { result: checked, ranCheck: true }
}
