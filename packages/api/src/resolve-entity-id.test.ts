import { expect, test } from "bun:test"
import { createIssue } from "@hanko/core/issue/create-issue"
import { makeTempRepo } from "@hanko/core/test/make-temp-repo"
import { resolveEntityId } from "#/resolve-entity-id"

test("頭の4文字以上で手元の ID に決め、短すぎる・無い ID は Error", async () => {
  const cwd = await makeTempRepo()
  const author = { name: "A", email: "a@example.com" }
  const issueId = String(await createIssue({ cwd, author, title: "題", body: "" }))

  expect(await resolveEntityId({ cwd, folder: "issues", text: issueId.slice(0, 4) })).toBe(issueId)
  expect(
    await resolveEntityId({ cwd, folder: "issues", text: issueId.slice(0, 3) }),
  ).toBeInstanceOf(Error)
  expect(await resolveEntityId({ cwd, folder: "prs", text: issueId })).toBeInstanceOf(Error)
})
