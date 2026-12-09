import { expect, test } from "bun:test"
import { createIssue } from "@hanko/core/issue/create-issue"
import { makeTempRepo } from "@hanko/core/test/make-temp-repo"
import { resolveLinkedIssue } from "@/resolve-linked-issue"
import { makeInput } from "@/test/make-input"

test("指定が無ければ null、短い ID なら Issue の ID に決める", async () => {
  const cwd = await makeTempRepo()
  const issueId = String(
    await createIssue({
      cwd,
      author: { name: "A", email: "a@example.com" },
      title: "題",
      body: "",
    }),
  )

  expect(await resolveLinkedIssue(makeInput({ cwd, positionals: [], options: {} }))).toBeNull()
  expect(
    await resolveLinkedIssue(
      makeInput({ cwd, positionals: [], options: { issue: issueId.slice(0, 5) } }),
    ),
  ).toBe(issueId)
  expect(
    await resolveLinkedIssue(makeInput({ cwd, positionals: [], options: { issue: "ffff" } })),
  ).toBeInstanceOf(Error)
})
