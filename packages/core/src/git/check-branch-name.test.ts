import { expect, test } from "bun:test"
import { checkBranchName } from "#/git/check-branch-name"
import { makeTempRepo } from "#/test/make-temp-repo"

test("ふつうのブランチの名前は通す", async () => {
  const cwd = await makeTempRepo()

  expect(await checkBranchName({ cwd, branch: "feature/login" })).toBe(true)
})

test("git では正しくても、別のものに読みかわる名前は断る", async () => {
  const cwd = await makeTempRepo()

  for (const branch of ["HEAD", "@", "refs/remotes/origin/main", "--upload-pack=x"]) {
    expect(await checkBranchName({ cwd, branch })).toBeInstanceOf(Error)
  }
})

test("正しくない形は断る", async () => {
  const cwd = await makeTempRepo()

  for (const branch of ["a..b", "a b", ""]) {
    expect(await checkBranchName({ cwd, branch })).toBeInstanceOf(Error)
  }
})
