import { expect, test } from "bun:test"
import { toPr } from "#/pr/to-pr"
import { withPrStateEvent } from "#/pr/with-pr-state-event"
import { sampleEvent } from "#/test/sample-event"
import { samplePrCreated } from "#/test/sample-pr-created"

const opened = toPr("x", [
  sampleEvent({ lamport: 1, email: "a@example.com", payload: samplePrCreated() }),
])
const closed = sampleEvent({ lamport: 2, email: "a@example.com", payload: { kind: "pr.closed" } })
const merged = sampleEvent({
  lamport: 3,
  email: "a@example.com",
  payload: { kind: "pr.merged", targetSha: "9".repeat(40), outside: false },
})

test("開いている PR を閉じる", () => {
  if (opened === null) {
    throw new Error("PR を作れない")
  }

  expect(withPrStateEvent(opened, closed)).toMatchObject({ state: "closed", updatedAt: closed.at })
})

test("閉じたあとでもマージはマージ済みにする", () => {
  if (opened === null) {
    throw new Error("PR を作れない")
  }

  expect(withPrStateEvent(withPrStateEvent(opened, closed), merged)).toMatchObject({
    state: "merged",
    mergedSha: "9".repeat(40),
  })
})

test("マージ済みは閉じない", () => {
  if (opened === null) {
    throw new Error("PR を作れない")
  }

  expect(withPrStateEvent(withPrStateEvent(opened, merged), closed).state).toBe("merged")
})
