import { expect, test } from "bun:test"
import { withIssueEvent } from "#/issue/with-issue-event"
import type { Issue } from "#/issue/types"
import { sampleEvent } from "#/test/sample-event"

const issue: Issue = {
  id: "x",
  title: "題",
  body: "",
  isClosed: false,
  author: { name: "a", email: "a@example.com" },
  createdAt: "2026-11-30T00:00:01.000Z",
  updatedAt: "2026-11-30T00:00:01.000Z",
  comments: [],
  skippedCommits: [],
}

test("コメントを足し、更新日時を進める", () => {
  const event = sampleEvent({
    lamport: 2,
    email: "b@example.com",
    payload: { kind: "comment.added", body: "見た" },
  })
  const next = withIssueEvent(issue, event)

  expect(next.comments).toEqual([
    { id: event.id, author: event.author, at: event.at, body: "見た" },
  ])
  expect(next.updatedAt).toBe(event.at)
  expect(issue.comments).toEqual([])
})

test("閉じる", () => {
  const event = sampleEvent({
    lamport: 2,
    email: "b@example.com",
    payload: { kind: "issue.closed" },
  })

  expect(withIssueEvent(issue, event).isClosed).toBe(true)
})

test("2回目の作成は何も変えない", () => {
  const event = sampleEvent({
    lamport: 2,
    email: "b@example.com",
    payload: { kind: "issue.created", title: "別", body: "" },
  })

  expect(withIssueEvent(issue, event)).toBe(issue)
})
