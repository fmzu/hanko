import { expect, test } from "bun:test"
import { integrateRefWithRetry } from "#/sync/integrate-ref-with-retry"
import { getRef } from "#/store/get-ref"
import { makeTempRepo } from "#/test/make-temp-repo"
import { eventChain } from "#/test/event-chain"

test("手元に無い ref を取り込む", async () => {
  const cwd = await makeTempRepo()
  const remote = await eventChain({ cwd, parent: null, email: "a@example.com" })

  expect(await integrateRefWithRetry({ cwd, localRef: "refs/hanko/issues/x", remote })).toBe(true)
  expect(await getRef({ cwd, ref: "refs/hanko/issues/x" })).toBe(remote)
})

test("取り込めない（受け取ったものがコミットでない）なら Error", async () => {
  const cwd = await makeTempRepo()

  expect(
    await integrateRefWithRetry({ cwd, localRef: "refs/hanko/issues/x", remote: "0".repeat(40) }),
  ).toBeInstanceOf(Error)
})
