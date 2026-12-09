import { expect, test } from "bun:test"
import { join } from "node:path"
import { tmpdir } from "node:os"
import { pushHanko } from "#/sync/push-hanko"
import { pullHanko } from "#/sync/pull-hanko"
import { createIssue } from "#/issue/create-issue"
import { getIssue } from "#/issue/get-issue"
import { gitText } from "#/git/git-text"
import { makeTempRemote } from "#/test/make-temp-remote"
import { cloneTemp } from "#/test/clone-temp"
import { addComment } from "#/test/add-comment"

const author = { name: "A", email: "a@example.com" }

test("2人が同じ Issue に同時に書いて送っても、両方の記録が残り、同期後は同じ状態になる", async () => {
  const remotePath = await makeTempRemote()
  const alice = await cloneTemp(remotePath, "a@example.com")
  const bob = await cloneTemp(remotePath, "b@example.com")
  const issueId = String(await createIssue({ cwd: alice, author, title: "題", body: "" }))

  await pushHanko({ cwd: alice, remote: "origin" })
  await pullHanko({ cwd: bob, remote: "origin" })
  await addComment({ cwd: alice, issueId, body: "alice" })
  await addComment({ cwd: bob, issueId, body: "bob" })

  expect(await pushHanko({ cwd: alice, remote: "origin" })).toEqual({ rejectedRefs: [] })
  expect(await pushHanko({ cwd: bob, remote: "origin" })).toEqual({ rejectedRefs: [] })

  await pullHanko({ cwd: alice, remote: "origin" })

  const aliceIssue = await getIssue({ cwd: alice, issueId })
  const bobIssue = await getIssue({ cwd: bob, issueId })

  expect(aliceIssue).toEqual(bobIssue)
  expect(
    aliceIssue instanceof Error || aliceIssue === null
      ? []
      : aliceIssue.comments.map((comment) => comment.body).toSorted(),
  ).toEqual(["alice", "bob"])
})

test("送るものが無くても成功", async () => {
  const cwd = await cloneTemp(await makeTempRemote(), "a@example.com")

  expect(await pushHanko({ cwd, remote: "origin" })).toEqual({ rejectedRefs: [] })
})

test("置き場に届かなければ Error で、手元の記録は残る", async () => {
  const remotePath = await makeTempRemote()
  const cwd = await cloneTemp(remotePath, "a@example.com")
  const issueId = String(await createIssue({ cwd, author, title: "題", body: "" }))

  await gitText({
    cwd,
    args: ["remote", "set-url", "origin", join(tmpdir(), "hanko-gone")],
    input: null,
  })

  expect(await pushHanko({ cwd, remote: "origin" })).toBeInstanceOf(Error)
  expect(await getIssue({ cwd, issueId })).toMatchObject({ title: "題" })
})

test("置き場の ref の1本が送り直しても通らない状態でも、他は届き、断られた ref が分かる", async () => {
  const remotePath = await makeTempRemote()
  const cwd = await cloneTemp(remotePath, "a@example.com")
  const first = String(await createIssue({ cwd, author, title: "1", body: "" }))
  const second = String(await createIssue({ cwd, author, title: "2", body: "" }))
  const blob = await gitText({
    cwd: remotePath,
    args: ["hash-object", "-w", "--stdin"],
    input: "not a commit",
  })

  await gitText({
    cwd: remotePath,
    args: ["update-ref", `refs/hanko/issues/${first}`, String(blob)],
    input: null,
  })

  const result = await pushHanko({ cwd, remote: "origin" })

  expect(result instanceof Error ? [] : result.rejectedRefs.map((entry) => entry.ref)).toEqual([
    `refs/hanko/issues/${first}`,
  ])
  expect(
    await gitText({
      cwd: remotePath,
      args: ["rev-parse", `refs/hanko/issues/${second}`],
      input: null,
    }),
  ).not.toBeInstanceOf(Error)
})

test("- で始まる remote の名前は Error で、git の引数として動かない", async () => {
  const cwd = await cloneTemp(await makeTempRemote(), "a@example.com")

  await createIssue({ cwd, author, title: "題", body: "" })

  expect(await pushHanko({ cwd, remote: "--receive-pack=touch pwned" })).toBeInstanceOf(Error)
})
