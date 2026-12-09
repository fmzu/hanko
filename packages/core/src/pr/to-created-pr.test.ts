import { expect, test } from "bun:test"
import { toCreatedPr } from "#/pr/to-created-pr"
import { sampleEvent } from "#/test/sample-event"
import { samplePrCreated } from "#/test/sample-pr-created"

test("作った出来事から、開いていてコメントもレビューも無い PR を作る", () => {
  const created = sampleEvent({ lamport: 1, email: "a@example.com", payload: samplePrCreated() })

  expect(toCreatedPr("x", created)).toEqual({
    id: "x",
    title: "直す",
    body: "",
    sourceBranch: "feature",
    targetBranch: "main",
    issueId: null,
    author: created.author,
    createdAt: created.at,
    updatedAt: created.at,
    createdHeadSha: "1".repeat(40),
    headSha: "1".repeat(40),
    state: "open",
    mergedSha: null,
    comments: [],
    reviews: [],
    skippedCommits: [],
  })
})

test("PR を作った出来事でなければ null", () => {
  const closed = sampleEvent({ lamport: 1, email: "a@example.com", payload: { kind: "pr.closed" } })

  expect(toCreatedPr("x", closed)).toBeNull()
})
