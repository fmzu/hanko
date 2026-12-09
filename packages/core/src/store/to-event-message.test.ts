import { expect, test } from "bun:test"
import { toEventMessage } from "#/store/to-event-message"
import { sampleEvent } from "#/test/sample-event"

test("1行目は要約、空行のあとに JSON", () => {
  const event = sampleEvent({
    lamport: 1,
    email: "a@example.com",
    payload: { kind: "issue.closed" },
  })
  const lines = toEventMessage(event).split("\n")

  expect(lines[0]).toBe("hanko: issue.closed")
  expect(lines[1]).toBe("")
  expect(JSON.parse(lines[2] ?? "")).toEqual(event)
})

test("本文に改行があっても JSON は1行に収まる", () => {
  const event = sampleEvent({
    lamport: 1,
    email: "a@example.com",
    payload: { kind: "comment.added", body: "1行目\n\n2行目" },
  })

  expect(toEventMessage(event).split("\n")).toHaveLength(4)
})
