import { trackingPrefix } from "#/sync/tracking-prefix"

/** 受け取り用の ref（`refs/hanko-remotes/<remote>/...`）に対応する、手元の ref の名前 */
export function toLocalRef(remote: string, trackingRef: string): string {
  return `refs/hanko/${trackingRef.slice(trackingPrefix(remote).length)}`
}
