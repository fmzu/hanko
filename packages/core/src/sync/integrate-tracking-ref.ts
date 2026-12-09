import { isHankoRefPath } from "#/sync/is-hanko-ref-path"
import { trackingPrefix } from "#/sync/tracking-prefix"
import { integrateRefWithRetry } from "#/sync/integrate-ref-with-retry"

type Props = {
  cwd: string
  remote: string
  trackingRef: string
  commit: string
}

/** 受け取り用の ref を1つ手元に取り込む。名前が hanko の記録の形でなければ取り込まない */
export async function integrateTrackingRef(props: Props): Promise<true | Error> {
  const path = props.trackingRef.slice(trackingPrefix(props.remote).length)

  if (!isHankoRefPath(path)) {
    return new Error(`hanko の記録の名前ではない ref: ${props.trackingRef}`)
  }

  return integrateRefWithRetry({
    cwd: props.cwd,
    localRef: `refs/hanko/${path}`,
    remote: props.commit,
  })
}
