import { expect, test } from "bun:test"
import { tryAppendEvent } from "#/store/try-append-event"
import { getEvents } from "#/store/get-events"
import { makeTempRepo } from "#/test/make-temp-repo"

const draft = {
  author: { name: "A", email: "a@example.com" },
  at: "2026-11-30T00:00:00.000Z",
  payload: { kind: "comment.added" as const, body: "こんにちは" },
}

test("出来事を書き、ID と lamport を付けて返す", async () => {
  const cwd = await makeTempRepo()
  const first = await tryAppendEvent({ cwd, ref: "refs/hanko/issues/x", draft })
  const second = await tryAppendEvent({ cwd, ref: "refs/hanko/issues/x", draft })
  const eventLog = await getEvents({ cwd, ref: "refs/hanko/issues/x" })

  expect(first).toMatchObject({ v: 1, lamport: 1, ...draft })
  expect(second).toMatchObject({ lamport: 2 })
  const readIds = eventLog instanceof Error ? [] : eventLog.events.map((event) => event.id)
  const writtenIds = [first, second].map((event) =>
    event === null || event instanceof Error ? "" : event.id,
  )

  expect(readIds).toEqual(writtenIds)
})
