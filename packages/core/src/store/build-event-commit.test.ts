import { expect, test } from "bun:test"
import { buildEventCommit } from "#/store/build-event-commit"
import { getEventsAt } from "#/store/get-events-at"
import { makeTempRepo } from "#/test/make-temp-repo"

const author = { name: "A", email: "a@example.com" }
const at = "2026-11-30T00:00:00.000Z"

test("親までの出来事の次の順番で、出来事を入れたコミットを作る", async () => {
  const cwd = await makeTempRepo()
  const first = await buildEventCommit({
    cwd,
    parent: null,
    draft: { author, at, payload: { kind: "issue.created", title: "題", body: "" } },
  })
  const parent = first instanceof Error ? null : first.commit
  const second = await buildEventCommit({
    cwd,
    parent,
    draft: { author, at, payload: { kind: "issue.closed" } },
  })
  const eventLog = await getEventsAt({
    cwd,
    commit: second instanceof Error ? null : second.commit,
  })

  expect(second).toMatchObject({ event: { lamport: 2, payload: { kind: "issue.closed" } } })
  expect(eventLog instanceof Error ? [] : eventLog.events.map((event) => event.lamport)).toEqual([
    1, 2,
  ])
})

test("形の違う出来事は Error で、コミットを作らない", async () => {
  const cwd = await makeTempRepo()

  expect(
    await buildEventCommit({
      cwd,
      parent: null,
      draft: { author, at, payload: { kind: "comment.added", body: "" } },
    }),
  ).toBeInstanceOf(Error)
})

test("親が無いコミットなら Error を伝える", async () => {
  const cwd = await makeTempRepo()

  expect(
    await buildEventCommit({
      cwd,
      parent: "0".repeat(40),
      draft: { author, at, payload: { kind: "issue.closed" } },
    }),
  ).toBeInstanceOf(Error)
})
