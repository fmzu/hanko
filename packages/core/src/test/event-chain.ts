import { writeEventCommit } from "#/store/write-event-commit"
import { sampleEvent } from "#/test/sample-event"

type Props = {
  cwd: string
  parent: string | null
  email: string
}

/** テスト用に、parent の上に出来事を1つ積んだコミットを作って返す */
export async function eventChain(props: Props): Promise<string> {
  const event = sampleEvent({ lamport: 1, email: props.email, payload: { kind: "issue.closed" } })

  return String(await writeEventCommit({ cwd: props.cwd, parent: props.parent, event }))
}
