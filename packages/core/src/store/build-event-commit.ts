import type { EventDraft, HankoEvent } from "#/event/types"
import { toNextEvent } from "#/event/to-next-event"
import { getEventsAt } from "#/store/get-events-at"
import { writeEventCommit } from "#/store/write-event-commit"

type Props = {
  cwd: string
  parent: string | null
  draft: EventDraft
}

/** parent までの出来事から次の順番を決め、出来事を入れたコミットを作る（ref はまだ動かさない） */
export async function buildEventCommit(
  props: Props,
): Promise<{ event: HankoEvent; commit: string } | Error> {
  const eventLog = await getEventsAt({ cwd: props.cwd, commit: props.parent })

  if (eventLog instanceof Error) {
    return eventLog
  }

  const event = toNextEvent(props.draft, eventLog.events)

  if (event instanceof Error) {
    return event
  }

  const commit = await writeEventCommit({ cwd: props.cwd, parent: props.parent, event })

  return commit instanceof Error ? commit : { event, commit }
}
