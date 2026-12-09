import { expect, test } from "bun:test"
import { appendEvent } from "#/store/append-event"
import { getEvents } from "#/store/get-events"
import { makeTempRepo } from "#/test/make-temp-repo"

const author = { name: "A", email: "a@example.com" }
const ref = "refs/hanko/issues/x"

test("同時に書いても、全部の出来事が残り、lamport が重ならない", async () => {
  const cwd = await makeTempRepo()
  const drafts = ["1", "2", "3", "4"].map((body) => ({
    author,
    at: "2026-11-30T00:00:00.000Z",
    payload: { kind: "comment.added" as const, body },
  }))
  const appended = await Promise.all(drafts.map((draft) => appendEvent({ cwd, ref, draft })))
  const eventLog = await getEvents({ cwd, ref })
  const events = eventLog instanceof Error ? [] : eventLog.events

  expect(appended.filter((event) => event instanceof Error)).toEqual([])
  expect(events.map((event) => event.lamport)).toEqual([1, 2, 3, 4])
  expect(
    events
      .map((event) => (event.payload.kind === "comment.added" ? event.payload.body : ""))
      .toSorted(),
  ).toEqual(["1", "2", "3", "4"])
})

test("SHA-256 のリポジトリでも書いて読める", async () => {
  const cwd = await makeTempRepo("sha256")
  const draft = {
    author,
    at: "2026-11-30T00:00:00.000Z",
    payload: { kind: "issue.closed" as const },
  }
  const appended = await appendEvent({ cwd, ref, draft })
  const eventLog = await getEvents({ cwd, ref })

  expect(appended).not.toBeInstanceOf(Error)
  const readIds = eventLog instanceof Error ? [] : eventLog.events.map((event) => event.id)

  expect(readIds).toEqual([appended instanceof Error ? "" : appended.id])
})

test("形の違う出来事は書かずに Error を返す", async () => {
  const cwd = await makeTempRepo()
  const draft = {
    author,
    at: "2026-11-30T00:00:00.000Z",
    payload: { kind: "comment.added" as const, body: "" },
  }

  expect(await appendEvent({ cwd, ref, draft })).toBeInstanceOf(Error)
  expect(await getEvents({ cwd, ref })).toEqual({ events: [], invalidCommits: [] })
})
