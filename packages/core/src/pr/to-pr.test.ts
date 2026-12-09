import { expect, test } from "bun:test"
import { toPr } from "#/pr/to-pr"
import { sampleEvent } from "#/test/sample-event"
import { samplePrCreated } from "#/test/sample-pr-created"

const created = sampleEvent({ lamport: 1, email: "a@example.com", payload: samplePrCreated() })

test("作成から順に当てて今の状態を作る", () => {
  const moved = sampleEvent({
    lamport: 2,
    email: "a@example.com",
    payload: { kind: "pr.head_moved", headSha: "2".repeat(40) },
  })

  expect(toPr("x", [created, moved])).toMatchObject({
    id: "x",
    title: "直す",
    createdHeadSha: "1".repeat(40),
    headSha: "2".repeat(40),
    updatedAt: moved.at,
    comments: [],
    reviews: [],
    skippedCommits: [],
  })
})

test("最初が PR の作成でなければ null", () => {
  expect(toPr("x", [])).toBeNull()
  expect(
    toPr("x", [
      sampleEvent({
        lamport: 1,
        email: "a@example.com",
        payload: { kind: "issue.created", title: "題", body: "" },
      }),
    ]),
  ).toBeNull()
})
