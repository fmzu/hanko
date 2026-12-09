import { getConfigTree } from "#/check/get-config-tree"
import type { CheckResult } from "#/check/types"

type Props = {
  cwd: string
  targetSha: string
  result: CheckResult
}

/**
 * 結果を流したときから、入れ先（targetSha）の `.hanko/`（設定と確認用スクリプト）が変わっているか。変わっていれば古い結果で、
 * 次の見回りで流し直される。それまでの間に、古い合格を今の合格として扱わないために使う（表示・承認の条件）。
 * 入れ先は呼ぶ側が SHA で渡す（承認の判定で、衝突の判定と同じ入れ先を見るため）。
 */
export async function isCheckStale(props: Props): Promise<boolean | Error> {
  const configTree = await getConfigTree(props)

  if (configTree instanceof Error) {
    return configTree
  }

  return configTree !== props.result.configTree
}
