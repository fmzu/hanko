import { expect, test } from "bun:test"
import { appendIssueEvent } from "#/issue/append-issue-event"
import { createIssue } from "#/issue/create-issue"
import { getIssue } from "#/issue/get-issue"
import { makeTempRepo } from "#/test/make-temp-repo"

const author = { name: "A", email: "a@example.com" }
const payload = { kind: "comment.added" as const, body: "本文" }

test("書いてよければ出来事を足して返す", async () => {
  const cwd = await makeTempRepo()
  const issueId = String(await createIssue({ cwd, author, title: "題", body: "" }))
  const appended = await appendIssueEvent({ cwd, issueId, author, payload, canAppend: () => null })

  expect(appended).toMatchObject({ lamport: 2, payload })
})

test("canAppend が断ればその Error を返し、書かない", async () => {
  const cwd = await makeTempRepo()
  const issueId = String(await createIssue({ cwd, author, title: "題", body: "" }))
  const refusal = new Error("だめ")

  expect(await appendIssueEvent({ cwd, issueId, author, payload, canAppend: () => refusal })).toBe(
    refusal,
  )
  expect(await getIssue({ cwd, issueId })).toMatchObject({ comments: [] })
})

test("Issue が無ければ Error", async () => {
  const cwd = await makeTempRepo()

  expect(
    await appendIssueEvent({
      cwd,
      issueId: "b".repeat(32),
      author,
      payload,
      canAppend: () => null,
    }),
  ).toBeInstanceOf(Error)
})
