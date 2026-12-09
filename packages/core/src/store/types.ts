import type { HankoEvent } from "#/event/types"

/** ref から読んだ出来事。形の違うコミットは読み飛ばし、その SHA を残す */
export type EventLog = {
  events: ReadonlyArray<HankoEvent>
  invalidCommits: ReadonlyArray<string>
}
