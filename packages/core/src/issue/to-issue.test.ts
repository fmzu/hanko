import { expect, test } from "bun:test"
import { toIssue } from "#/issue/to-issue"
import { sampleEvent } from "#/test/sample-event"

const created = sampleEvent({
  lamport: 1,
  email: "a@example.com",
  payload: { kind: "issue.created", title: "題", body: "本文" },
})
const closed = sampleEvent({
  lamport: 2,
  email: "a@example.com",
  payload: { kind: "issue.closed" },
})

test("作成から順に当てて今の状態を作る", () => {
  expect(toIssue("x", [created, closed])).toEqual({
    id: "x",
    title: "題",
    body: "本文",
    isClosed: true,
    author: created.author,
    createdAt: created.at,
    updatedAt: closed.at,
    comments: [],
    skippedCommits: [],
  })
})

test("出来事が無ければ null", () => {
  expect(toIssue("x", [])).toBeNull()
})

test("最初が作成でなければ null", () => {
  expect(toIssue("x", [closed])).toBeNull()
})
