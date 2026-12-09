import { eventSchema } from "#/event/event-schema"
import type { EventDraft, HankoEvent } from "#/event/types"
import { newId } from "#/id/new-id"
import { nextLamport } from "#/event/next-lamport"

/**
 * 書く前の出来事に ID と順番を付けて、次に積む出来事にする。
 * 読むときと同じ形の決まりで確かめ、合わなければ Error を返す（書けたのに読めない出来事を作らないため）。
 */
export function toNextEvent(
  draft: EventDraft,
  events: ReadonlyArray<HankoEvent>,
): HankoEvent | Error {
  const parsed = eventSchema.safeParse({
    ...draft,
    v: 1,
    id: newId(),
    lamport: nextLamport(events),
  })

  if (!parsed.success) {
    return new Error(`出来事の形が違う: ${parsed.error.message}`)
  }

  return parsed.data
}
