import { expect, test } from "bun:test"
import { createIssue } from "@hanko/core/issue/create-issue"
import { makeMergeRepo } from "@hanko/core/test/make-merge-repo"
import { pickPr } from "@hanko/core/test/pick-pr"
import { readPrRow } from "#/read-pr-row"

const author = { name: "A", email: "a@example.com" }

test("開いている PR は、今の head の確認の結果と、承認できるかを添える", async () => {
  const repo = await makeMergeRepo({
    testScript: "process.exit(0)",
    mainFiles: {},
    branches: { a: { "a.txt": "a" } },
  })
  const row = await readPrRow({ cwd: repo.cwd, remote: "origin", pr: pickPr(repo.prs, "a") })

  expect(row).toMatchObject({
    title: "a",
    state: "open",
    check: { status: "passed" },
    problems: [],
    approvable: true,
    issueTitle: null,
  })
})

test("紐づく Issue の題名を添える", async () => {
  const repo = await makeMergeRepo({
    testScript: "process.exit(0)",
    mainFiles: {},
    branches: { a: { "a.txt": "a" } },
  })
  const issueId = String(
    await createIssue({ cwd: repo.cwd, author, title: "ボタンが効かない", body: "" }),
  )
  const pr = { ...pickPr(repo.prs, "a"), issueId }

  expect(await readPrRow({ cwd: repo.cwd, remote: "origin", pr })).toMatchObject({
    issueId,
    issueTitle: "ボタンが効かない",
  })
})

test("確認がまだ無い head は check が null で、承認できない", async () => {
  const repo = await makeMergeRepo({
    testScript: "process.exit(0)",
    mainFiles: {},
    branches: { a: { "a.txt": "a" } },
  })
  const pr = { ...pickPr(repo.prs, "a"), headSha: "f".repeat(40) }
  const row = await readPrRow({ cwd: repo.cwd, remote: "origin", pr })

  expect(row.check).toBeNull()
  expect(row.approvable).toBe(false)
})
