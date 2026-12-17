import { expect, test } from "bun:test"
import { isMergedTaskBranch } from "#/task/is-merged-task-branch"
import { samplePr } from "#/test/sample-pr"

test("マージ済みの PR だけなら true", () => {
  const prs = [samplePr({ state: "merged" })]

  expect(isMergedTaskBranch({ prs, branch: "feature" })).toBe(true)
})

test("閉じた PR だけなら false", () => {
  expect(isMergedTaskBranch({ prs: [samplePr({ state: "closed" })], branch: "feature" })).toBe(
    false,
  )
})

test("開いている PR があれば、マージ済みの PR があっても false", () => {
  const prs = [samplePr({ state: "merged" }), samplePr({ state: "open" })]

  expect(isMergedTaskBranch({ prs, branch: "feature" })).toBe(false)
})

test("ほかのブランチの PR や、PR が無いときは false", () => {
  expect(isMergedTaskBranch({ prs: [samplePr({ state: "merged" })], branch: "task/a" })).toBe(false)
  expect(isMergedTaskBranch({ prs: [], branch: "feature" })).toBe(false)
})
