import { expect, test } from "bun:test"
import { checkLinkedIssue } from "#/pr/check-linked-issue"
import { createIssue } from "#/issue/create-issue"
import { makeTempRepo } from "#/test/make-temp-repo"

test("紐づけないなら通す", async () => {
  expect(await checkLinkedIssue(await makeTempRepo(), null)).toBe(true)
})

test("ある Issue なら通し、無い Issue なら Error", async () => {
  const cwd = await makeTempRepo()
  const issueId = String(
    await createIssue({
      cwd,
      author: { name: "A", email: "a@example.com" },
      title: "題",
      body: "",
    }),
  )

  expect(await checkLinkedIssue(cwd, issueId)).toBe(true)
  expect(await checkLinkedIssue(cwd, "b".repeat(32))).toBeInstanceOf(Error)
})
