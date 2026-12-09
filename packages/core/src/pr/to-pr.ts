import type { HankoEvent } from "#/event/types"
import { toCreatedPr } from "#/pr/to-created-pr"
import type { Pr } from "#/pr/types"
import { withPrEvent } from "#/pr/with-pr-event"

/**
 * 並べ済みの出来事から PR の今の状態を組み立てる。
 * 最初の出来事が PR の作成でなければ、PR として読めないので null を返す。
 */
export function toPr(prId: string, events: ReadonlyArray<HankoEvent>): Pr | null {
  const first = events[0]

  if (first === undefined) {
    return null
  }

  const created = toCreatedPr(prId, first)

  if (created === null) {
    return null
  }

  return events.slice(1).reduce(withPrEvent, created)
}
