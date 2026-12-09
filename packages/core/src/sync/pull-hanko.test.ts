import { expect, test } from "bun:test"
import { pullHanko } from "#/sync/pull-hanko"
import { pushHanko } from "#/sync/push-hanko"
import { createIssue } from "#/issue/create-issue"
import { getIssue } from "#/issue/get-issue"
import { makeTempRemote } from "#/test/make-temp-remote"
import { cloneTemp } from "#/test/clone-temp"
import { addComment } from "#/test/add-comment"

const author = { name: "A", email: "a@example.com" }

test("受け取っても、まだ送っていない手元の記録は消えない（試作で起きた落とし穴）", async () => {
  const remotePath = await makeTempRemote()
  const alice = await cloneTemp(remotePath, "a@example.com")
  const bob = await cloneTemp(remotePath, "b@example.com")
  const issueId = String(await createIssue({ cwd: alice, author, title: "題", body: "" }))

  await pushHanko({ cwd: alice, remote: "origin" })
  await pullHanko({ cwd: bob, remote: "origin" })
  await addComment({ cwd: bob, issueId, body: "bob-unsent" })
  await addComment({ cwd: alice, issueId, body: "alice-sent" })
  await pushHanko({ cwd: alice, remote: "origin" })

  const pulled = await pullHanko({ cwd: bob, remote: "origin" })
  const issue = await getIssue({ cwd: bob, issueId })
  const bodies =
    issue === null || issue instanceof Error ? [] : issue.comments.map((comment) => comment.body)

  expect(pulled).toMatchObject({ failures: [] })
  expect(bodies.toSorted()).toEqual(["alice-sent", "bob-unsent"])
})

test("置き場に届かなければ Error", async () => {
  const cwd = await cloneTemp(await makeTempRemote(), "a@example.com")

  expect(await pullHanko({ cwd, remote: "no-such-remote" })).toBeInstanceOf(Error)
})
