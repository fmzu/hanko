import type { z } from "zod"
import type { authorSchema, eventSchema, payloadSchema } from "#/event/event-schema"

export type Author = z.infer<typeof authorSchema>

export type Payload = z.infer<typeof payloadSchema>

export type HankoEvent = z.infer<typeof eventSchema>

/** 書く前の出来事。ID と順番は書くときに決まる */
export type EventDraft = {
  author: Author
  at: string
  payload: Payload
}

/** レビューの判定。承認の条件には数えない（条件になるのは serve が流した確認の結果だけ） */
export type ReviewVerdict = Extract<Payload, { kind: "review.added" }>["verdict"]
