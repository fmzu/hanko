import { expect, test } from "bun:test"
import { findOpenPr } from "#/pr/find-open-pr"
import { samplePr } from "#/test/sample-pr"

test("元と入れ先が合う、開いている PR を返す", () => {
  const open = samplePr({ id: "1".repeat(32) })
  const prs = [samplePr({ id: "2".repeat(32), state: "closed" }), open]

  expect(findOpenPr({ prs, sourceBranch: "feature", targetBranch: "main" })).toBe(open)
})

test("閉じた・マージ済み・ほかの入れ先の PR は数えない", () => {
  const prs = [
    samplePr({ state: "closed" }),
    samplePr({ state: "merged" }),
    samplePr({ targetBranch: "develop" }),
    samplePr({ sourceBranch: "other" }),
  ]

  expect(findOpenPr({ prs, sourceBranch: "feature", targetBranch: "main" })).toBeNull()
})
