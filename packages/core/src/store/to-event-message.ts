import type { HankoEvent } from "#/event/types"

/**
 * 出来事を入れるコミットのメッセージ。
 * 1行目は `git log` で人が読むための要約、空行のあとに出来事の JSON を1行で置く。
 */
export function toEventMessage(event: HankoEvent): string {
  return `hanko: ${event.payload.kind}\n\n${JSON.stringify(event)}\n`
}
