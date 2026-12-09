import { expect, test } from "bun:test"
import { listIssueIds } from "#/issue/list-issue-ids"
import { createIssue } from "#/issue/create-issue"
import { gitText } from "#/git/git-text"
import { makeTempRepo } from "#/test/make-temp-repo"

const author = { name: "A", email: "a@example.com" }

test("Issue が無ければ空", async () => {
  expect(await listIssueIds(await makeTempRepo())).toEqual([])
})

test("作った Issue の ID を返し、形の違う ref の名前は入れない", async () => {
  const cwd = await makeTempRepo()
  const issueId = String(await createIssue({ cwd, author, title: "題", body: "" }))
  const head = await gitText({
    cwd,
    args: ["rev-parse", `refs/hanko/issues/${issueId}`],
    input: null,
  })

  await gitText({
    cwd,
    args: ["update-ref", "refs/hanko/issues/not-an-id", String(head)],
    input: null,
  })

  expect(await listIssueIds(cwd)).toEqual([issueId])
})
