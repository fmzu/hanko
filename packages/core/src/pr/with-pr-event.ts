import type { HankoEvent } from "#/event/types"
import type { Pr } from "#/pr/types"
import { withPrStateEvent } from "#/pr/with-pr-state-event"

/**
 * 今の PR に出来事を1つ当てた、次の状態を返す。
 * 閉じる・マージの出来事は withPrStateEvent に任せる。PR に関係しない種類の出来事は、何も変えずに返す。
 */
export function withPrEvent(pr: Pr, event: HankoEvent): Pr {
  const payload = event.payload

  if (payload.kind === "comment.added") {
    const comment = { id: event.id, author: event.author, at: event.at, body: payload.body }

    return { ...pr, comments: [...pr.comments, comment], updatedAt: event.at }
  }

  if (payload.kind === "review.added") {
    const review = {
      id: event.id,
      author: event.author,
      at: event.at,
      verdict: payload.verdict,
      body: payload.body,
    }

    return { ...pr, reviews: [...pr.reviews, review], updatedAt: event.at }
  }

  if (payload.kind === "pr.head_moved") {
    return { ...pr, headSha: payload.headSha, updatedAt: event.at }
  }

  return withPrStateEvent(pr, event)
}
