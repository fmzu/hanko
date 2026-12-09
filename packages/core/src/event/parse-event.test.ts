import { expect, test } from "bun:test"
import { parseEvent } from "#/event/parse-event"
import { sampleEvent } from "#/test/sample-event"

const event = sampleEvent({
  lamport: 1,
  email: "a@example.com",
  payload: { kind: "issue.created", title: "題", body: "" },
})

test("正しい出来事を読める", () => {
  expect(parseEvent(JSON.stringify(event))).toEqual(event)
})

test("JSON でなければ Error", () => {
  expect(parseEvent("hanko")).toBeInstanceOf(Error)
})

test("知らない種類の出来事は Error", () => {
  const unknownKind = { ...event, payload: { kind: "issue.deleted" } }

  expect(parseEvent(JSON.stringify(unknownKind))).toBeInstanceOf(Error)
})

test("題が空の Issue は Error", () => {
  const emptyTitle = { ...event, payload: { kind: "issue.created", title: "", body: "" } }

  expect(parseEvent(JSON.stringify(emptyTitle))).toBeInstanceOf(Error)
})

test("知らない版は Error", () => {
  expect(parseEvent(JSON.stringify({ ...event, v: 2 }))).toBeInstanceOf(Error)
})
