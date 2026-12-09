import { GitError } from "#/git/git-error"
import { getRef } from "#/store/get-ref"
import { getEventsAt } from "#/store/get-events-at"
import type { EventLog } from "#/store/types"

type Props = {
  cwd: string
  ref: string
}

/** ref に積まれた出来事を全部読み、決まった順に並べて返す */
export async function getEvents(props: Props): Promise<EventLog | GitError> {
  const head = await getRef(props)

  if (head instanceof GitError) {
    return head
  }

  return getEventsAt({ cwd: props.cwd, commit: head })
}
