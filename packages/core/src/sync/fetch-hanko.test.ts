import { expect, test } from "bun:test"
import { fetchHanko } from "#/sync/fetch-hanko"
import { pushHanko } from "#/sync/push-hanko"
import { getRef } from "#/store/get-ref"
import { createIssue } from "#/issue/create-issue"
import { issueRef } from "#/issue/issue-ref"
import { makeTempRemote } from "#/test/make-temp-remote"
import { gitText } from "#/git/git-text"
import { cloneTemp } from "#/test/clone-temp"

const author = { name: "A", email: "a@example.com" }

test("置き場の記録を受け取り用の ref に入れ、手元の ref には触らない", async () => {
  const remotePath = await makeTempRemote()
  const alice = await cloneTemp(remotePath, "a@example.com")
  const bob = await cloneTemp(remotePath, "b@example.com")
  const issueId = String(await createIssue({ cwd: alice, author, title: "題", body: "" }))

  await pushHanko({ cwd: alice, remote: "origin" })

  const trackingRefs = await fetchHanko({ cwd: bob, remote: "origin" })

  expect(trackingRefs).toEqual(
    new Map([
      [
        `refs/hanko-remotes/origin/issues/${issueId}`,
        String(await getRef({ cwd: alice, ref: issueRef(issueId) })),
      ],
    ]),
  )
  expect(await getRef({ cwd: bob, ref: issueRef(issueId) })).toBeNull()
})

test("置き場に届かなければ Error", async () => {
  const cwd = await cloneTemp(await makeTempRemote(), "a@example.com")

  expect(await fetchHanko({ cwd, remote: "no-such-remote" })).toBeInstanceOf(Error)
})

test("hanko/ で始まるブランチは、受け取り用の ref に入らない", async () => {
  const remotePath = await makeTempRemote()
  const alice = await cloneTemp(remotePath, "a@example.com")
  const bob = await cloneTemp(remotePath, "b@example.com")

  await gitText({
    cwd: alice,
    args: ["commit", "--quiet", "--allow-empty", "-m", "code"],
    input: null,
  })
  await gitText({
    cwd: alice,
    args: ["push", "--quiet", "origin", `HEAD:refs/heads/hanko/issues/${"a".repeat(32)}`],
    input: null,
  })
  await gitText({ cwd: bob, args: ["fetch", "--quiet", "origin"], input: null })

  expect(await fetchHanko({ cwd: bob, remote: "origin" })).toEqual(new Map())
})
