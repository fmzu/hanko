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

test("2 か所から同じ Issue に同時に書いて送っても、置き場に全部の記録がそろう", async () => {
  const remotePath = await makeTempRemote()
  const alice = await cloneTemp(remotePath, "a@example.com")
  const bob = await cloneTemp(remotePath, "b@example.com")
  const issueId = String(await createIssue({ cwd: alice, author, title: "題", body: "" }))

  await pushWithRetry({ cwd: alice, remote: "origin" })
  await pullHanko({ cwd: bob, remote: "origin" })

  const writeAndSend = async (cwd: string, name: string): Promise<void> => {
    for (const index of [1, 2, 3, 4, 5]) {
      await addComment({ cwd, issueId, body: `${name}${index}` })
      await pushWithRetry({ cwd, remote: "origin" })
    }
  }

  await Promise.all([writeAndSend(alice, "a"), writeAndSend(bob, "b")])
  await pushWithRetry({ cwd: alice, remote: "origin" })
  await pushWithRetry({ cwd: bob, remote: "origin" })

  const onRemote = await getIssue({ cwd: remotePath, issueId })
  const bodies =
    onRemote === null || onRemote instanceof Error
      ? []
      : onRemote.comments.map((comment) => comment.body)

  expect(bodies.toSorted()).toEqual(["a1", "a2", "a3", "a4", "a5", "b1", "b2", "b3", "b4", "b5"])
})
