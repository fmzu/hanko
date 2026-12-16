import { fetchBranches } from "@hanko/core/sync/fetch-branches"
import { pullBeforeRead } from "@hanko/core/sync/pull-before-read"

type Props = {
  cwd: string
  remote: string
}

/**
 * マージの候補を見る前に、置き場からブランチと記録を受け取る（serve の見回りと同じ受け取り方）。
 * 受け取れなくても手元で続けられるので失敗にはせず、注意の文を返す。
 */
export async function receiveForMerge(props: Props): Promise<ReadonlyArray<string>> {
  const fetched = await fetchBranches(props)
  const pullWarning = await pullBeforeRead(props.cwd)
  const warnings = [
    fetched instanceof Error ? `ブランチを受け取れない: ${fetched.message}` : null,
    pullWarning,
  ]

  return warnings.filter((warning) => warning !== null)
}
