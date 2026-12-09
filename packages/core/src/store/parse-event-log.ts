import type { HankoEvent } from "#/event/types"
import { parseEvent } from "#/event/parse-event"
import { compareEvents } from "#/event/compare-events"
import { toLogRecord } from "#/store/to-log-record"
import type { EventLog } from "#/store/types"

/**
 * `git log -z --format=%H%n%b` の出力から出来事を取り出し、決まった順に並べる。
 * 形の違うコミットは読み飛ばして SHA を残す（1件が壊れていても、その Issue・PR 全体を読めなくしないため）。
 * 同じ ID の出来事が2つあれば、SHA が小さいコミットのほうを採る（git log の順に左右されないため）。
 */
export function parseEventLog(log: string): EventLog {
  const found = new Map<string, { commit: string; event: HankoEvent }>()
  const invalidCommits: Array<string> = []

  for (const record of log
    .split("\x00")
    .map(toLogRecord)
    .filter((entry) => entry.commit !== "")) {
    const event = parseEvent(record.body)
    const existing = event instanceof Error ? undefined : found.get(event.id)

    if (event instanceof Error) {
      invalidCommits.push(record.commit)
    } else if (existing === undefined || record.commit < existing.commit) {
      found.set(event.id, { commit: record.commit, event })
    }
  }

  return {
    events: Array.from(found.values(), (entry) => entry.event).toSorted(compareEvents),
    invalidCommits,
  }
}
