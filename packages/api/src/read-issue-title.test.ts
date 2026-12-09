import { expect, test } from "bun:test"
import { createIssue } from "@hanko/core/issue/create-issue"
import { makeTempRepo } from "@hanko/core/test/make-temp-repo"
import { readIssueTitle } from "#/read-issue-title"

test("紐づく Issue の題名を読む", async () => {
  const cwd = await makeTempRepo()
  const author = { name: "A", email: "a@example.com" }
  const issueId = String(await createIssue({ cwd, author, title: "ログインを直す", body: "" }))

  expect(await readIssueTitle({ cwd, issueId })).toBe("ログインを直す")
})

test("紐づいていない・手元に無い・ID の形が違うときは null", async () => {
  const cwd = await makeTempRepo()

  expect(await readIssueTitle({ cwd, issueId: null })).toBeNull()
  expect(await readIssueTitle({ cwd, issueId: "0".repeat(32) })).toBeNull()
  expect(await readIssueTitle({ cwd, issueId: "x~1" })).toBeNull()
})
