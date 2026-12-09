import { fetchHanko } from "#/sync/fetch-hanko"
import { integrateAll } from "#/sync/integrate-all"
import type { PullResult } from "#/sync/types"

type Props = {
  cwd: string
  remote: string
}

/**
 * 置き場から hanko の記録を受け取り、手元の ref に取り込む。
 * 受け取り用の ref に入れてから取り込むので、まだ送っていない手元の記録は消えない。
 */
export async function pullHanko(props: Props): Promise<PullResult | Error> {
  const trackingRefs = await fetchHanko(props)

  if (trackingRefs instanceof Error) {
    return trackingRefs
  }

  return integrateAll({ cwd: props.cwd, remote: props.remote, trackingRefs })
}
