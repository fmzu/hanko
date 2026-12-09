import { expect, test } from "bun:test"
import { checkPrBranches } from "#/pr/check-pr-branches"
import { makeTempRepo } from "#/test/make-temp-repo"

test("名前が正しく、違うブランチなら true", async () => {
  expect(
    await checkPrBranches({
      cwd: await makeTempRepo(),
      sourceBranch: "feature/x",
      targetBranch: "main",
    }),
  ).toBe(true)
})

test("同じブランチ・正しくない名前は Error", async () => {
  const cwd = await makeTempRepo()

  expect(await checkPrBranches({ cwd, sourceBranch: "main", targetBranch: "main" })).toBeInstanceOf(
    Error,
  )
  expect(await checkPrBranches({ cwd, sourceBranch: "--x", targetBranch: "main" })).toBeInstanceOf(
    Error,
  )
})
