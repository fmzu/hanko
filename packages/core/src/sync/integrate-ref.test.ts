import { expect, test } from "bun:test"
import { integrateRef } from "#/sync/integrate-ref"
import { getRef } from "#/store/get-ref"
import { gitText } from "#/git/git-text"
import { makeTempRepo } from "#/test/make-temp-repo"
import { eventChain } from "#/test/event-chain"

const localRef = "refs/hanko/issues/x"

test("分かれていれば、つないだコミットへ手元の ref を進める", async () => {
  const cwd = await makeTempRepo()
  const base = await eventChain({ cwd, parent: null, email: "a@example.com" })
  const local = await eventChain({ cwd, parent: base, email: "b@example.com" })
  const remote = await eventChain({ cwd, parent: base, email: "c@example.com" })

  await gitText({ cwd, args: ["update-ref", localRef, local], input: null })

  expect(await integrateRef({ cwd, localRef, remote })).toBe(true)

  const head = String(await getRef({ cwd, ref: localRef }))

  expect(await gitText({ cwd, args: ["log", "-1", "--format=%P", head], input: null })).toBe(
    `${local} ${remote}`,
  )
})

test("手元が進んでいれば ref を動かさない", async () => {
  const cwd = await makeTempRepo()
  const remote = await eventChain({ cwd, parent: null, email: "a@example.com" })
  const local = await eventChain({ cwd, parent: remote, email: "b@example.com" })

  await gitText({ cwd, args: ["update-ref", localRef, local], input: null })

  expect(await integrateRef({ cwd, localRef, remote })).toBe(true)
  expect(await getRef({ cwd, ref: localRef })).toBe(local)
})
