import { expect, test } from "bun:test"
import { createIssue } from "#/issue/create-issue"
import { getIssue } from "#/issue/get-issue"
import { recordMerge } from "#/pr/record-merge"
import { recordOutsideMerge } from "#/serve/record-outside-merge"
import { makeCheckedRepo } from "#/test/make-checked-repo"

const author = { name: "serve", email: "serve@example.com" }

test("マージを記録できなければ、Issue は閉じない", async () => {
  const repo = await makeCheckedRepo({})
  const issueId = String(await createIssue({ cwd: repo.cwd, author, title: "題", body: "" }))
  const pr = { ...repo.pr, issueId }

  await recordMerge({
    cwd: repo.cwd,
    prId: pr.id,
    author,
    targetSha: "9".repeat(40),
    outside: true,
  })

  const served = await recordOutsideMerge({ cwd: repo.cwd, author, pr }, "9".repeat(40))

  expect(served).toMatchObject({ merged: false })
  expect(served.error).toContain("外でのマージを記録できない")
  expect(await getIssue({ cwd: repo.cwd, issueId })).toMatchObject({ isClosed: false })
})
