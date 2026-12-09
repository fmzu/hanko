import { expect, test } from "bun:test"
import { getIssue } from "#/issue/get-issue"
import { makeTempRepo } from "#/test/make-temp-repo"
import { gitText } from "#/git/git-text"

test("無い Issue は null", async () => {
  const cwd = await makeTempRepo()

  expect(await getIssue({ cwd, issueId: "0".repeat(32) })).toBeNull()
})

test("ID の形が違えば Error（git の書き方で別の時点を読ませない）", async () => {
  const cwd = await makeTempRepo()

  expect(await getIssue({ cwd, issueId: `${"0".repeat(32)}~1` })).toBeInstanceOf(Error)
})

test("ref はあるのに作成の出来事が読めなければ、無いとは区別して Error", async () => {
  const cwd = await makeTempRepo()
  const issueId = "0".repeat(32)
  const tree = await gitText({ cwd, args: ["mktree"], input: "" })
  const commit = await gitText({
    cwd,
    args: ["commit-tree", String(tree)],
    input: "hanko: broken\n\nnot json\n",
  })

  await gitText({
    cwd,
    args: ["update-ref", `refs/hanko/issues/${issueId}`, String(commit)],
    input: null,
  })

  expect(await getIssue({ cwd, issueId })).toBeInstanceOf(Error)
})
