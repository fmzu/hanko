import { expect, test } from "bun:test"
import { createIssue } from "#/issue/create-issue"
import { getIssue } from "#/issue/get-issue"
import { makeTempRepo } from "#/test/make-temp-repo"

test("作った Issue を ID で読める", async () => {
  const cwd = await makeTempRepo()
  const author = { name: "A", email: "a@example.com" }
  const issueId = String(
    await createIssue({ cwd, author, title: "ボタンが動かない", body: "押しても何も起きない" }),
  )
  const issue = await getIssue({ cwd, issueId })

  expect(issue).toMatchObject({
    id: issueId,
    title: "ボタンが動かない",
    body: "押しても何も起きない",
    isClosed: false,
    author,
  })
})

test("題が空なら Error で、Issue は作られない", async () => {
  const cwd = await makeTempRepo()
  const author = { name: "A", email: "a@example.com" }

  expect(await createIssue({ cwd, author, title: "", body: "" })).toBeInstanceOf(Error)
})
