import { expect, test } from "bun:test"
import { nextLamport } from "#/event/next-lamport"
import { sampleEvent } from "#/test/sample-event"

const closed = { kind: "issue.closed" as const }

test("出来事が無ければ 1", () => {
  expect(nextLamport([])).toBe(1)
})

test("一番大きい lamport の次", () => {
  const events = [
    sampleEvent({ lamport: 4, email: "a@example.com", payload: closed }),
    sampleEvent({ lamport: 2, email: "b@example.com", payload: closed }),
  ]

  expect(nextLamport(events)).toBe(5)
})
