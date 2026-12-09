import type { HankoEvent } from "#/event/types"

/** 次に書く出来事の lamport。今ある中で一番大きい値の次にする */
export function nextLamport(events: ReadonlyArray<HankoEvent>): number {
  const lamports = events.map((event) => event.lamport)

  return Math.max(0, ...lamports) + 1
}
