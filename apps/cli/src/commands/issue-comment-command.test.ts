import { expect, test } from "bun:test"
import { createIssue } from "@hanko/core/issue/create-issue"
import { getIssue } from "@hanko/core/issue/get-issue"
import { issueCommentCommand } from "@/commands/issue-comment-command"
import { makeInput } from "@/test/make-input"
import { makeSyncedClones } from "@/test/make-synced-clones"

const author = { name: "A", email: "a@example.com" }

test("コメントを書いて送る", async () => {
  const clones = await makeSyncedClones()
  const issueId = String(await createIssue({ cwd: clones.alice, author, title: "題", body: "" }))
  const result = await issueCommentCommand(
    makeInput({
      cwd: clones.alice,
      positionals: [issueId],
      options: { body: "見ます", json: true },
    }),
  )
  const issue = await getIssue({ cwd: clones.alice, issueId })

  expect(JSON.parse(result.stdout)).toMatchObject({ ok: true, issueId })
  expect(
    issue instanceof Error || issue === null ? null : issue.comments.map((comment) => comment.body),
  ).toEqual(["見ます"])
})

test("本文が空なら、分かる文で失敗する", async () => {
  const clones = await makeSyncedClones()
  const issueId = String(await createIssue({ cwd: clones.alice, author, title: "題", body: "" }))
  const result = await issueCommentCommand(
    makeInput({ cwd: clones.alice, positionals: [issueId], options: {} }),
  )

  expect(result.exitCode).toBe(1)
  expect(result.stderr).toBe("エラー: --body か --body-file で本文を指定してください\n")
})
