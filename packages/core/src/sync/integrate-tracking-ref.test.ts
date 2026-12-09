import { expect, test } from "bun:test"
import { integrateTrackingRef } from "#/sync/integrate-tracking-ref"
import { getRef } from "#/store/get-ref"
import { makeTempRepo } from "#/test/make-temp-repo"
import { eventChain } from "#/test/event-chain"

test("正しい名前なら手元に取り込む", async () => {
  const cwd = await makeTempRepo()
  const commit = await eventChain({ cwd, parent: null, email: "a@example.com" })
  const path = `prs/${"c".repeat(32)}`

  expect(
    await integrateTrackingRef({
      cwd,
      remote: "origin",
      trackingRef: `refs/hanko-remotes/origin/${path}`,
      commit,
    }),
  ).toBe(true)
  expect(await getRef({ cwd, ref: `refs/hanko/${path}` })).toBe(commit)
})

test("形の違う名前は取り込まず、手元に ref を作らない", async () => {
  const cwd = await makeTempRepo()
  const commit = await eventChain({ cwd, parent: null, email: "a@example.com" })

  expect(
    await integrateTrackingRef({
      cwd,
      remote: "origin",
      trackingRef: "refs/hanko-remotes/origin/notes/evil",
      commit,
    }),
  ).toBeInstanceOf(Error)
  expect(await getRef({ cwd, ref: "refs/hanko/notes/evil" })).toBeNull()
})
