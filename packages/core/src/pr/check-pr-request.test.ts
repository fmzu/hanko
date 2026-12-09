import { expect, test } from "bun:test"
import { checkPrRequest } from "#/pr/check-pr-request"
import { makeBranchRepo } from "#/test/make-branch-repo"

const base = {
  remote: "origin",
  author: { name: "A", email: "a@example.com" },
  title: "直す",
  body: "",
  sourceBranch: "feature",
  targetBranch: "main",
  issueId: null,
}

test("全部そろっていれば true", async () => {
  const repo = await makeBranchRepo()

  expect(await checkPrRequest({ ...base, cwd: repo.cwd })).toBe(true)
})

test("題が空・登録されていない remote・入れ先が置き場に無いなら Error", async () => {
  const repo = await makeBranchRepo()

  expect(await checkPrRequest({ ...base, cwd: repo.cwd, title: "" })).toBeInstanceOf(Error)
  expect(await checkPrRequest({ ...base, cwd: repo.cwd, remote: "nowhere" })).toBeInstanceOf(Error)
  expect(await checkPrRequest({ ...base, cwd: repo.cwd, targetBranch: "develop" })).toBeInstanceOf(
    Error,
  )
})
