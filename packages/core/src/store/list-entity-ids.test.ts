import { expect, test } from "bun:test"
import { listEntityIds } from "#/store/list-entity-ids"
import { createIssue } from "#/issue/create-issue"
import { gitText } from "#/git/git-text"
import { makeTempRepo } from "#/test/make-temp-repo"

test("指定したフォルダの、形の正しい ID だけを返す", async () => {
  const cwd = await makeTempRepo()
  const issueId = String(
    await createIssue({
      cwd,
      author: { name: "A", email: "a@example.com" },
      title: "題",
      body: "",
    }),
  )
  const head = await gitText({
    cwd,
    args: ["rev-parse", `refs/hanko/issues/${issueId}`],
    input: null,
  })

  await gitText({
    cwd,
    args: ["update-ref", "refs/hanko/issues/NOT-AN-ID", String(head)],
    input: null,
  })

  expect(await listEntityIds(cwd, "issues")).toEqual([issueId])
  expect(await listEntityIds(cwd, "prs")).toEqual([])
})
