import { expect, test } from "bun:test"
import { pushWithRetry } from "#/sync/push-with-retry"
import { pushOnce } from "#/sync/push-once"
import { pullHanko } from "#/sync/pull-hanko"
import { createIssue } from "#/issue/create-issue"
import { getIssue } from "#/issue/get-issue"
import { makeTempRemote } from "#/test/make-temp-remote"
import { cloneTemp } from "#/test/clone-temp"
import { addComment } from "#/test/add-comment"

const author = { name: "A", email: "a@example.com" }

test("先を越されて弾かれたら、受け取ってつないでから送り直し、置き場に両方の記録が残る", async () => {
  const remotePath = await makeTempRemote()
  const alice = await cloneTemp(remotePath, "a@example.com")
  const bob = await cloneTemp(remotePath, "b@example.com")
  const issueId = String(await createIssue({ cwd: alice, author, title: "題", body: "" }))

  await pushWithRetry({ cwd: alice, remote: "origin" })
  await pullHanko({ cwd: bob, remote: "origin" })
  await addComment({ cwd: alice, issueId, body: "alice" })
  await addComment({ cwd: bob, issueId, body: "bob" })
  await pushWithRetry({ cwd: alice, remote: "origin" })

  const firstTry = await pushOnce({ cwd: bob, remote: "origin" })

  expect(firstTry instanceof Error ? [] : firstTry.map((entry) => entry.reason)).toEqual([
    "[rejected] (fetch first)",
  ])
  expect(await pushWithRetry({ cwd: bob, remote: "origin" })).toEqual({ rejectedRefs: [] })

  const onRemote = await getIssue({ cwd: remotePath, issueId })
  const bodies =
    onRemote === null || onRemote instanceof Error
      ? []
      : onRemote.comments.map((comment) => comment.body)

  expect(bodies.toSorted()).toEqual(["alice", "bob"])
})
