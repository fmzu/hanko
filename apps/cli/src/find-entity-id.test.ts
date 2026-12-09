import { expect, test } from "bun:test"
import { createIssue } from "@hanko/core/issue/create-issue"
import { makeTempRepo } from "@hanko/core/test/make-temp-repo"
import { findEntityId } from "@/find-entity-id"

const author = { name: "A", email: "a@example.com" }

test("短い ID から手元の Issue の ID を決める", async () => {
  const cwd = await makeTempRepo()
  const issueId = String(await createIssue({ cwd, author, title: "題", body: "" }))

  expect(await findEntityId({ cwd, folder: "issues", text: issueId.slice(0, 7) })).toBe(issueId)
})

test("種類が違えば当てない", async () => {
  const cwd = await makeTempRepo()
  const issueId = String(await createIssue({ cwd, author, title: "題", body: "" }))

  expect(await findEntityId({ cwd, folder: "prs", text: issueId.slice(0, 7) })).toBeInstanceOf(
    Error,
  )
})
