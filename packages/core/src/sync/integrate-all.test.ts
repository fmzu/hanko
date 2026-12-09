import { expect, test } from "bun:test"
import { integrateAll } from "#/sync/integrate-all"
import { makeTempRepo } from "#/test/make-temp-repo"
import { eventChain } from "#/test/event-chain"

const good = `issues/${"a".repeat(32)}`
const bad = `issues/${"b".repeat(32)}`

test("1つが失敗しても、残りは取り込む", async () => {
  const cwd = await makeTempRepo()
  const commit = await eventChain({ cwd, parent: null, email: "a@example.com" })
  const trackingRefs = new Map([
    [`refs/hanko-remotes/origin/${bad}`, "0".repeat(40)],
    [`refs/hanko-remotes/origin/${good}`, commit],
  ])
  const result = await integrateAll({ cwd, remote: "origin", trackingRefs })

  expect(result.integratedRefs).toEqual([`refs/hanko/${good}`])
  expect(result.failures.map((failure) => failure.ref)).toEqual([`refs/hanko/${bad}`])
})
