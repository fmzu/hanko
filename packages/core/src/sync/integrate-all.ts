import { toLocalRef } from "#/sync/to-local-ref"
import { integrateTrackingRef } from "#/sync/integrate-tracking-ref"
import type { PullResult } from "#/sync/types"

type Props = {
  cwd: string
  remote: string
  trackingRefs: ReadonlyMap<string, string>
}

/** 受け取り用の ref をすべて手元に取り込む。1つが失敗しても残りは続ける */
export async function integrateAll(props: Props): Promise<PullResult> {
  const integratedRefs: Array<string> = []
  const failures: Array<{ ref: string; error: Error }> = []

  for (const entry of props.trackingRefs) {
    const localRef = toLocalRef(props.remote, entry[0])
    const integrated = await integrateTrackingRef({
      cwd: props.cwd,
      remote: props.remote,
      trackingRef: entry[0],
      commit: entry[1],
    })

    if (integrated instanceof Error) {
      failures.push({ ref: localRef, error: integrated })
    } else {
      integratedRefs.push(localRef)
    }
  }

  return { integratedRefs, failures }
}
