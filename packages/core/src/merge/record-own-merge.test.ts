import { expect, test } from "bun:test"
import { createIssue } from "#/issue/create-issue"
import { getIssue } from "#/issue/get-issue"
import { recordOwnMerge } from "#/merge/record-own-merge"
import { getPr } from "#/pr/get-pr"
import { makeCheckedRepo } from "#/test/make-checked-repo"

const author = { name: "人", email: "person@example.com" }

test("マージ済みにして紐づく Issue を閉じ、マージのコミットを返す", async () => {
  const repo = await makeCheckedRepo({})
  const issueId = String(await createIssue({ cwd: repo.cwd, author, title: "題", body: "" }))
  const mergeSha = "9".repeat(40)

  expect(
    await recordOwnMerge({ cwd: repo.cwd, author, pr: { ...repo.pr, issueId }, mergeSha }),
  ).toEqual({ mergeSha, warning: null })
  expect(await getPr({ cwd: repo.cwd, prId: repo.pr.id })).toMatchObject({
    state: "merged",
    mergedSha: mergeSha,
  })
  expect(await getIssue({ cwd: repo.cwd, issueId })).toMatchObject({ isClosed: true })
})
