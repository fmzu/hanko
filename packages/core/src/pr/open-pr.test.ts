import { expect, test } from "bun:test"
import { openPr } from "#/pr/open-pr"
import { getPr } from "#/pr/get-pr"
import { createIssue } from "#/issue/create-issue"
import { gitText } from "#/git/git-text"
import { listRefs } from "#/store/list-refs"
import { makeBranchRepo } from "#/test/make-branch-repo"

const author = { name: "A", email: "a@example.com" }
const request = {
  remote: "origin",
  author,
  title: "ログインを直す",
  body: "",
  sourceBranch: "feature",
  targetBranch: "main",
  issueId: null,
}

test("元のブランチを置き場へ送ってから PR を記録する", async () => {
  const repo = await makeBranchRepo()
  const issueId = String(
    await createIssue({ cwd: repo.cwd, author, title: "ログインできない", body: "" }),
  )
  const prId = String(await openPr({ ...request, cwd: repo.cwd, issueId }))
  const head = await gitText({ cwd: repo.cwd, args: ["rev-parse", "feature"], input: null })

  expect(await gitText({ cwd: repo.remotePath, args: ["rev-parse", "feature"], input: null })).toBe(
    head,
  )
  expect(await getPr({ cwd: repo.cwd, prId })).toMatchObject({
    title: "ログインを直す",
    sourceBranch: "feature",
    targetBranch: "main",
    issueId,
    headSha: head,
    createdHeadSha: head,
  })
})

test("入れ先が置き場に無ければ、元のブランチも送らず PR も作らない", async () => {
  const repo = await makeBranchRepo()

  expect(await openPr({ ...request, cwd: repo.cwd, targetBranch: "develop" })).toBeInstanceOf(Error)
  expect(
    await gitText({
      cwd: repo.remotePath,
      args: ["rev-parse", "--verify", "--quiet", "feature"],
      input: null,
    }),
  ).toBeInstanceOf(Error)
  expect(await listRefs({ cwd: repo.cwd, prefix: "refs/hanko/" })).toEqual(new Map())
})

test("置き場の元のブランチの方が進んでいて送れなければ、PR を作らない", async () => {
  const repo = await makeBranchRepo()

  await gitText({ cwd: repo.cwd, args: ["push", "--quiet", "origin", "feature"], input: null })
  await gitText({
    cwd: repo.cwd,
    args: ["commit", "--quiet", "--amend", "--allow-empty", "-m", "書きかえ"],
    input: null,
  })

  expect(await openPr({ ...request, cwd: repo.cwd })).toBeInstanceOf(Error)
  expect(await listRefs({ cwd: repo.cwd, prefix: "refs/hanko/" })).toEqual(new Map())
})

test("題が空・無い Issue・同じブランチは、置き場とやりとりする前に断る", async () => {
  const repo = await makeBranchRepo()

  expect(await openPr({ ...request, cwd: repo.cwd, title: "" })).toBeInstanceOf(Error)
  expect(await openPr({ ...request, cwd: repo.cwd, issueId: "c".repeat(32) })).toBeInstanceOf(Error)
  expect(await openPr({ ...request, cwd: repo.cwd, sourceBranch: "main" })).toBeInstanceOf(Error)
  expect(
    await gitText({
      cwd: repo.remotePath,
      args: ["rev-parse", "--verify", "--quiet", "feature"],
      input: null,
    }),
  ).toBeInstanceOf(Error)
})
