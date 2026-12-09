import { isEntityId } from "#/id/is-entity-id"
import { getEvents } from "#/store/get-events"
import { toPr } from "#/pr/to-pr"
import { prRef } from "#/pr/pr-ref"
import type { Pr } from "#/pr/types"

type Props = {
  cwd: string
  prId: string
}

/**
 * 手元の ref から PR を1件読む。ref が無ければ null。
 * ref はあるのに作成の出来事が読めないときは、「無い」と区別して Error を返す。
 * 形の違うコミットは読み飛ばし、skippedCommits に残す（呼ぶ側が知らせる）。
 */
export async function getPr(props: Props): Promise<Pr | null | Error> {
  if (!isEntityId(props.prId)) {
    return new Error(`PR の ID の形が違う: ${props.prId}`)
  }

  const eventLog = await getEvents({ cwd: props.cwd, ref: prRef(props.prId) })

  if (eventLog instanceof Error) {
    return eventLog
  }

  if (eventLog.events.length === 0 && eventLog.invalidCommits.length === 0) {
    return null
  }

  const pr =
    toPr(props.prId, eventLog.events) ?? new Error(`PR ${props.prId} の作成の出来事が読めない`)

  return pr instanceof Error ? pr : { ...pr, skippedCommits: eventLog.invalidCommits }
}
