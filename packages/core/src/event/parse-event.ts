import { eventSchema } from "#/event/event-schema"
import { parseJson } from "#/event/parse-json"
import type { HankoEvent } from "#/event/types"

/** コミットに入っていた JSON の文字列を出来事として読む。形が違えば Error を返す */
export function parseEvent(text: string): HankoEvent | Error {
  const json = parseJson(text)

  if (json instanceof Error) {
    return json
  }

  const parsed = eventSchema.safeParse(json.value)

  if (!parsed.success) {
    return new Error(`出来事の形が違う: ${parsed.error.message}`)
  }

  return parsed.data
}
