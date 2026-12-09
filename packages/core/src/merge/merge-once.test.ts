import { expect, test } from "bun:test"
import { gitText } from "#/git/git-text"
import { mergeOnce } from "#/merge/merge-once"
import { cloneTemp } from "#/test/clone-temp"
import { makeMergeRepo } from "#/test/make-merge-repo"
import { pickPr } from "#/test/pick-pr"

const author = { name: "人", email: "person@example.com" }

test("判定のあとで置き場の入れ先が動いていれば moved を返し、何も送らない", async () => {
  const repo = await makeMergeRepo({
    testScript: "process.exit(0)",
    mainFiles: {},
    branches: { a: { "a.txt": "a" } },
  })
  const other = await cloneTemp(repo.remotePath, "b@example.com")

  await gitText({ cwd: other, args: ["switch", "--quiet", "main"], input: null })
  await gitText({
    cwd: other,
    args: ["commit", "--quiet", "--allow-empty", "-m", "進める"],
    input: null,
  })
  await gitText({ cwd: other, args: ["push", "--quiet", "origin", "HEAD:main"], input: null })

  const moved = String(await gitText({ cwd: other, args: ["rev-parse", "HEAD"], input: null }))
  const props = { cwd: repo.cwd, remote: "origin", author, pr: pickPr(repo.prs, "a") }

  expect(await mergeOnce(props)).toEqual({ status: "moved" })
  expect(
    await gitText({ cwd: repo.remotePath, args: ["rev-parse", "refs/heads/main"], input: null }),
  ).toBe(moved)
})

test("入れられれば merged、承認できなければ理由つきの Error", async () => {
  const repo = await makeMergeRepo({
    testScript: "process.exit(0)",
    mainFiles: {},
    branches: { a: { "a.txt": "a" } },
  })
  const pr = pickPr(repo.prs, "a")
  const props = { cwd: repo.cwd, remote: "origin", author }

  expect(String(await mergeOnce({ ...props, pr: { ...pr, state: "closed" } }))).toContain(
    "まだマージできない: PR は開いていない",
  )
  expect(await mergeOnce({ ...props, pr })).toMatchObject({
    status: "merged",
    merged: { warning: null },
  })
})
