import { trackingPrefix } from "#/sync/tracking-prefix"

/**
 * 置き場の `refs/hanko/*` を、受け取り用の ref に入れる fetch の refspec。
 * 受け取り用の置き場所はブランチの受け取り先（`refs/remotes/`）と重ならない所にする。
 * 重なると、`hanko/` で始まるブランチが記録として取り込まれるため。
 */
export function hankoRefspec(remote: string): string {
  return `+refs/hanko/*:${trackingPrefix(remote)}*`
}
