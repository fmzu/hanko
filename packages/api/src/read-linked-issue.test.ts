import { expect, test } from "bun:test"
import { createIssue } from "@hanko/core/issue/create-issue"
import { makeTempRepo } from "@hanko/core/test/make-temp-repo"
import { readLinkedIssue } from "#/read-linked-issue"

test("紐づく Issue を読み、紐づいていない・無いときは null", async () => {
  const cwd = await makeTempRepo()
  const author = { name: "A", email: "a@example.com" }
  const issueId = String(await createIssue({ cwd, author, title: "直して", body: "" }))

  expect(await readLinkedIssue({ cwd, issueId })).toMatchObject({ title: "直して" })
  expect(await readLinkedIssue({ cwd, issueId: null })).toBeNull()
  expect(await readLinkedIssue({ cwd, issueId: "f".repeat(32) })).toBeNull()
})
