import type { HankoEvent } from "#/event/types"
import type { Issue } from "#/issue/types"
import { withIssueEvent } from "#/issue/with-issue-event"

/**
 * 並べ済みの出来事から Issue の今の状態を組み立てる。
 * 最初の出来事が作成でなければ、Issue として読めないので null を返す。
 */
export function toIssue(issueId: string, events: ReadonlyArray<HankoEvent>): Issue | null {
  const first = events[0]

  if (first === undefined || first.payload.kind !== "issue.created") {
    return null
  }

  const created: Issue = {
    id: issueId,
    title: first.payload.title,
    body: first.payload.body,
    isClosed: false,
    author: first.author,
    createdAt: first.at,
    updatedAt: first.at,
    comments: [],
    skippedCommits: [],
  }

  return events.slice(1).reduce(withIssueEvent, created)
}
