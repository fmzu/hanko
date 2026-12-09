import { isEntityId } from "#/id/is-entity-id"
import { getEvents } from "#/store/get-events"
import { toIssue } from "#/issue/to-issue"
import { issueRef } from "#/issue/issue-ref"
import type { Issue } from "#/issue/types"

type Props = {
  cwd: string
  issueId: string
}

/**
 * 手元の ref から Issue を1件読む。ref が無ければ null。
 * ref はあるのに作成の出来事が読めないときは、「無い」と区別して Error を返す。
 * 形の違うコミットは読み飛ばし、skippedCommits に残す（呼ぶ側が知らせる）。
 */
export async function getIssue(props: Props): Promise<Issue | null | Error> {
  if (!isEntityId(props.issueId)) {
    return new Error(`Issue の ID の形が違う: ${props.issueId}`)
  }

  const eventLog = await getEvents({ cwd: props.cwd, ref: issueRef(props.issueId) })

  if (eventLog instanceof Error) {
    return eventLog
  }

  if (eventLog.events.length === 0 && eventLog.invalidCommits.length === 0) {
    return null
  }

  const issue =
    toIssue(props.issueId, eventLog.events) ??
    new Error(`Issue ${props.issueId} の作成の出来事が読めない`)

  return issue instanceof Error ? issue : { ...issue, skippedCommits: eventLog.invalidCommits }
}
