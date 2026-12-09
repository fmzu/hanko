import { expect, test } from "bun:test"
import { closeIssue } from "#/issue/close-issue"
import { closeLinkedIssue } from "#/issue/close-linked-issue"
import { createIssue } from "#/issue/create-issue"
import { getIssue } from "#/issue/get-issue"
import { makeTempRepo } from "#/test/make-temp-repo"

const author = { name: "A", email: "a@example.com" }

test("紐づく Issue を閉じる", async () => {
  const cwd = await makeTempRepo()
  const issueId = String(await createIssue({ cwd, author, title: "題", body: "" }))

  expect(await closeLinkedIssue({ cwd, author, issueId })).toBe(true)
  expect(await getIssue({ cwd, issueId })).toMatchObject({ isClosed: true })
})

test("紐づいていない・無い・もう閉じているときは何もしない", async () => {
  const cwd = await makeTempRepo()
  const issueId = String(await createIssue({ cwd, author, title: "題", body: "" }))

  await closeIssue({ cwd, issueId, author })

  expect(await closeLinkedIssue({ cwd, author, issueId: null })).toBe(true)
  expect(await closeLinkedIssue({ cwd, author, issueId: "f".repeat(32) })).toBe(true)
  expect(await closeLinkedIssue({ cwd, author, issueId })).toBe(true)
})
