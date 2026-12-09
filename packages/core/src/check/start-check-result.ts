import { getCheckMarks } from "#/check/get-check-marks"
import { getConfigTree } from "#/check/get-config-tree"
import { toRunningResult } from "#/check/to-running-result"
import type { CheckResult } from "#/check/types"

type Props = {
  cwd: string
  prId: string
  headSha: string
  targetSha: string
}

/** これから流す確認の結果（running）を、入れ先の `.hanko/` の ID と目印を読んで作る。目印を判定できなければ marks は null */
export async function startCheckResult(props: Props): Promise<CheckResult | Error> {
  const configTree = await getConfigTree(props)

  if (configTree instanceof Error) {
    return configTree
  }

  const marks = await getCheckMarks(props)

  return toRunningResult({ ...props, configTree, marks: marks instanceof Error ? null : marks })
}
