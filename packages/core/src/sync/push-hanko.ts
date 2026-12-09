import { listRefs } from "#/store/list-refs"
import { checkRemote } from "#/sync/check-remote"
import { pushWithRetry } from "#/sync/push-with-retry"
import type { PushResult } from "#/sync/types"

type Props = {
  cwd: string
  remote: string
}

/**
 * 手元の hanko の記録を置き場へ送る。送るものが無ければ何もしない。
 * 置き場に届かなければ Error、断られた ref は結果に入れて返す（どちらも手元の記録は残る）。
 */
export async function pushHanko(props: Props): Promise<PushResult | Error> {
  const checked = await checkRemote(props)

  if (checked instanceof Error) {
    return checked
  }

  const localRefs = await listRefs({ cwd: props.cwd, prefix: "refs/hanko/" })

  if (localRefs instanceof Error) {
    return localRefs
  }

  if (localRefs.size === 0) {
    return { rejectedRefs: [] }
  }

  return pushWithRetry(props)
}
