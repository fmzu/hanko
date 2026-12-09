import { expect, test } from "bun:test"
import { join } from "node:path"
import { pullBeforeRead } from "#/sync/pull-before-read"
import { pushHanko } from "#/sync/push-hanko"
import { createIssue } from "#/issue/create-issue"
import { listIssueIds } from "#/issue/list-issue-ids"
import { gitText } from "#/git/git-text"
import { makeTempRemote } from "#/test/make-temp-remote"
import { cloneTemp } from "#/test/clone-temp"

const author = { name: "A", email: "a@example.com" }

test("受け取れたら null で、別の clone が書いた Issue が見える", async () => {
  const remotePath = await makeTempRemote()
  const alice = await cloneTemp(remotePath, "a@example.com")
  const bob = await cloneTemp(remotePath, "b@example.com")
  const issueId = String(await createIssue({ cwd: alice, author, title: "題", body: "" }))

  await pushHanko({ cwd: alice, remote: "origin" })

  expect(await pullBeforeRead(bob)).toBeNull()
  expect(await listIssueIds(bob)).toEqual([issueId])
})

test("置き場に届かなければ注意の文を返す", async () => {
  const remotePath = await makeTempRemote()
  const cwd = await cloneTemp(remotePath, "a@example.com")

  await gitText({
    cwd,
    args: ["remote", "set-url", "origin", join(remotePath, "missing")],
    input: null,
  })

  expect(typeof (await pullBeforeRead(cwd))).toBe("string")
})
