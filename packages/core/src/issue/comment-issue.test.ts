import { expect, test } from "bun:test"
import { commentIssue } from "#/issue/comment-issue"
import { closeIssue } from "#/issue/close-issue"
import { createIssue } from "#/issue/create-issue"
import { getIssue } from "#/issue/get-issue"
import { listRefs } from "#/store/list-refs"
import { makeTempRepo } from "#/test/make-temp-repo"

const author = { name: "A", email: "a@example.com" }

test("コメントを書くと Issue に増える。閉じた Issue にも書ける", async () => {
  const cwd = await makeTempRepo()
  const issueId = String(await createIssue({ cwd, author, title: "題", body: "" }))

  await closeIssue({ cwd, issueId, author })
  await commentIssue({ cwd, issueId, author, body: "閉じた理由" })

  const issue = await getIssue({ cwd, issueId })

  expect(
    issue instanceof Error || issue === null ? null : issue.comments.map((comment) => comment.body),
  ).toEqual(["閉じた理由"])
})

test("無い Issue には書かず、ref も作らない", async () => {
  const cwd = await makeTempRepo()
  const issueId = "a".repeat(32)

  expect(await commentIssue({ cwd, issueId, author, body: "x" })).toBeInstanceOf(Error)
  expect(await listRefs({ cwd, prefix: "refs/hanko/" })).toEqual(new Map())
})

test("ID の形が違えば Error", async () => {
  expect(
    await commentIssue({ cwd: await makeTempRepo(), issueId: "../x", author, body: "x" }),
  ).toBeInstanceOf(Error)
})
