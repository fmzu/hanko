import { expect, test } from "bun:test"
import { closeIssue } from "#/issue/close-issue"
import { createIssue } from "#/issue/create-issue"
import { getIssue } from "#/issue/get-issue"
import { getEvents } from "#/store/get-events"
import { issueRef } from "#/issue/issue-ref"
import { makeTempRepo } from "#/test/make-temp-repo"

const author = { name: "A", email: "a@example.com" }

test("Issue を閉じる", async () => {
  const cwd = await makeTempRepo()
  const issueId = String(await createIssue({ cwd, author, title: "題", body: "" }))

  await closeIssue({ cwd, issueId, author })

  expect(await getIssue({ cwd, issueId })).toMatchObject({ isClosed: true })
})

test("閉じた Issue をもう一度閉じると Error で、出来事は増えない", async () => {
  const cwd = await makeTempRepo()
  const issueId = String(await createIssue({ cwd, author, title: "題", body: "" }))

  await closeIssue({ cwd, issueId, author })

  expect(await closeIssue({ cwd, issueId, author })).toBeInstanceOf(Error)

  const eventLog = await getEvents({ cwd, ref: issueRef(issueId) })

  expect(eventLog instanceof Error ? null : eventLog.events.length).toBe(2)
})
