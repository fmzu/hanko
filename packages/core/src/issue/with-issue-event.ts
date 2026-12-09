import type { HankoEvent } from "#/event/types"
import type { Issue } from "#/issue/types"

/**
 * 今の Issue に出来事を1つ当てた、次の状態を返す。
 * Issue に関係しない種類の出来事は、何も変えずに返す。
 */
export function withIssueEvent(issue: Issue, event: HankoEvent): Issue {
  const payload = event.payload

  if (payload.kind === "comment.added") {
    const comment = { id: event.id, author: event.author, at: event.at, body: payload.body }

    return { ...issue, comments: [...issue.comments, comment], updatedAt: event.at }
  }

  if (payload.kind === "issue.closed") {
    return { ...issue, isClosed: true, updatedAt: event.at }
  }

  return issue
}
