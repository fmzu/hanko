import { expect, test } from "bun:test"
import { toNextEvent } from "#/event/to-next-event"
import { sampleEvent } from "#/test/sample-event"

const author = { name: "A", email: "a@example.com" }
const at = "2026-11-30T00:00:00.000Z"

test("ID と次の順番を付ける", () => {
  const before = sampleEvent({
    lamport: 3,
    email: "b@example.com",
    payload: { kind: "issue.closed" },
  })
  const next = toNextEvent({ author, at, payload: { kind: "issue.closed" } }, [before])

  expect(next).toMatchObject({ v: 1, lamport: 4, author, at, payload: { kind: "issue.closed" } })
})

test("読めない形になる出来事は Error（題が空、時刻にずれ付き）", () => {
  const emptyTitle = toNextEvent(
    { author, at, payload: { kind: "issue.created", title: "", body: "" } },
    [],
  )
  const offsetTime = toNextEvent(
    { author, at: "2026-11-30T09:00:00+09:00", payload: { kind: "issue.closed" } },
    [],
  )

  expect(emptyTitle).toBeInstanceOf(Error)
  expect(offsetTime).toBeInstanceOf(Error)
})
