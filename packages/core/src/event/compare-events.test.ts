import { expect, test } from "bun:test"
import { compareEvents } from "#/event/compare-events"
import { sampleEvent } from "#/test/sample-event"

const closed = { kind: "issue.closed" as const }

test("lamport が小さいほうが先", () => {
  const early = sampleEvent({ lamport: 1, email: "b@example.com", payload: closed })
  const late = sampleEvent({ lamport: 2, email: "a@example.com", payload: closed })

  expect([late, early].toSorted(compareEvents)).toEqual([early, late])
})

test("lamport が同じなら、メールの順", () => {
  const alice = sampleEvent({ lamport: 3, email: "a@example.com", payload: closed })
  const bob = sampleEvent({ lamport: 3, email: "b@example.com", payload: closed })

  expect([bob, alice].toSorted(compareEvents)).toEqual([alice, bob])
})

test("lamport もメールも同じなら、ID の順", () => {
  const base = sampleEvent({ lamport: 3, email: "a@example.com", payload: closed })
  const first = { ...base, id: "0".repeat(32) }
  const second = { ...base, id: "f".repeat(32) }

  expect([second, first].toSorted(compareEvents)).toEqual([first, second])
  expect(compareEvents(first, first)).toBe(0)
})
