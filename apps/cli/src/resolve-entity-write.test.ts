import { expect, test } from "bun:test"
import { createIssue } from "@hanko/core/issue/create-issue"
import { gitText } from "@hanko/core/git/git-text"
import { makeTempRepo } from "@hanko/core/test/make-temp-repo"
import { resolveEntityWrite } from "@/resolve-entity-write"
import { makeInput } from "@/test/make-input"

const author = { name: "A", email: "a@example.com" }

test("書く先の Issue と書いた人を決める。置き場が無いことは注意にする", async () => {
  const cwd = await makeTempRepo()
  const issueId = String(await createIssue({ cwd, author, title: "題", body: "" }))
  const resolved = await resolveEntityWrite(
    makeInput({ cwd, positionals: [issueId.slice(0, 7)], options: {} }),
    "issues",
  )

  expect(resolved).toMatchObject({
    id: issueId,
    author: { name: "テスト", email: "test@example.com" },
  })
  expect(resolved instanceof Error ? null : resolved.warnings).toHaveLength(1)
})

test("書いた人が決まらなければ Error", async () => {
  const cwd = await makeTempRepo()

  await gitText({ cwd, args: ["config", "--unset", "user.email"], input: null })

  expect(
    await resolveEntityWrite(makeInput({ cwd, positionals: ["abcd"], options: {} }), "issues"),
  ).toBeInstanceOf(Error)
})
