import { expect, test } from "bun:test"
import { withPrEvent } from "#/pr/with-pr-event"
import { toPr } from "#/pr/to-pr"
import { sampleEvent } from "#/test/sample-event"
import { samplePrCreated } from "#/test/sample-pr-created"

const pr = toPr("x", [
  sampleEvent({ lamport: 1, email: "a@example.com", payload: samplePrCreated() }),
])

test("コメントとレビューを足す", () => {
  const comment = sampleEvent({
    lamport: 2,
    email: "b@example.com",
    payload: { kind: "comment.added", body: "見ます" },
  })
  const review = sampleEvent({
    lamport: 3,
    email: "b@example.com",
    payload: { kind: "review.added", verdict: "request_changes", body: "テストが無い" },
  })
  const next = pr === null ? null : withPrEvent(withPrEvent(pr, comment), review)

  expect(next?.comments.map((entry) => entry.body)).toEqual(["見ます"])
  expect(next?.reviews).toEqual([
    {
      id: review.id,
      author: review.author,
      at: review.at,
      verdict: "request_changes",
      body: "テストが無い",
    },
  ])
})

test("head が動いた出来事で head を進める。関係しない出来事は何も変えない", () => {
  const moved = sampleEvent({
    lamport: 2,
    email: "a@example.com",
    payload: { kind: "pr.head_moved", headSha: "3".repeat(40) },
  })
  const unrelated = sampleEvent({
    lamport: 3,
    email: "a@example.com",
    payload: { kind: "issue.closed" },
  })

  expect(pr === null ? null : withPrEvent(pr, moved).headSha).toBe("3".repeat(40))
  expect(pr === null ? null : withPrEvent(pr, unrelated)).toBe(pr)
})
