import { expect, test } from "bun:test"
import { findDuplicatePrs } from "#/pr/find-duplicate-prs"
import { toPr } from "#/pr/to-pr"
import type { Pr } from "#/pr/types"
import { sampleEvent } from "#/test/sample-event"
import { samplePrCreated } from "#/test/sample-pr-created"

/** テスト用の開いた PR（feature → main） */
function openedPr(id: string): Pr {
  const pr = toPr(id, [
    sampleEvent({ lamport: 1, email: "a@example.com", payload: samplePrCreated() }),
  ])

  if (pr === null) {
    throw new Error("PR を作れない")
  }

  return pr
}

test("同じ元 → 入れ先で開いているものだけ返す", () => {
  const prs = [
    openedPr("a"),
    { ...openedPr("b"), state: "closed" as const },
    { ...openedPr("c"), targetBranch: "develop" },
  ]

  expect(
    findDuplicatePrs({ prs, sourceBranch: "feature", targetBranch: "main" }).map((pr) => pr.id),
  ).toEqual(["a"])
})
