import { expect, test } from "bun:test"
import { getPr } from "#/pr/get-pr"
import { mergeNextPr } from "#/merge/merge-next-pr"
import { makeMergeRepo } from "#/test/make-merge-repo"
import { pickPr } from "#/test/pick-pr"

const author = { name: "A", email: "a@example.com" }

test("前で止まっていなければマージする", async () => {
  const repo = await makeMergeRepo({
    testScript: "process.exit(0)",
    mainFiles: {},
    branches: { a: { "a.txt": "a" } },
  })
  const prId = pickPr(repo.prs, "a").id
  const outcome = await mergeNextPr({
    cwd: repo.cwd,
    remote: "origin",
    author,
    prId,
    stopped: false,
  })

  expect(outcome).toMatchObject({ prId, status: "merged" })
  expect(await getPr({ cwd: repo.cwd, prId })).toMatchObject({ state: "merged" })
})

test("前で止まっていれば試さない", async () => {
  const repo = await makeMergeRepo({
    testScript: "process.exit(0)",
    mainFiles: {},
    branches: { a: { "a.txt": "a" } },
  })
  const prId = pickPr(repo.prs, "a").id
  const outcome = await mergeNextPr({
    cwd: repo.cwd,
    remote: "origin",
    author,
    prId,
    stopped: true,
  })

  expect(outcome).toMatchObject({ prId, status: "skipped" })
  expect(await getPr({ cwd: repo.cwd, prId })).toMatchObject({ state: "open" })
})
