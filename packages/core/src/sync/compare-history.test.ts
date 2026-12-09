import { expect, test } from "bun:test"
import { compareHistory } from "#/sync/compare-history"
import { makeTempRepo } from "#/test/make-temp-repo"
import { eventChain } from "#/test/event-chain"

test("同じか手元が進んでいれば included、遅れていれば behind、分かれていれば diverged", async () => {
  const cwd = await makeTempRepo()
  const base = await eventChain({ cwd, parent: null, email: "a@example.com" })
  const left = await eventChain({ cwd, parent: base, email: "b@example.com" })
  const right = await eventChain({ cwd, parent: base, email: "c@example.com" })

  expect(await compareHistory({ cwd, local: base, remote: base })).toBe("included")
  expect(await compareHistory({ cwd, local: left, remote: base })).toBe("included")
  expect(await compareHistory({ cwd, local: base, remote: left })).toBe("behind")
  expect(await compareHistory({ cwd, local: left, remote: right })).toBe("diverged")
})

test("無いコミットなら Error", async () => {
  const cwd = await makeTempRepo()

  expect(
    await compareHistory({ cwd, local: "0".repeat(40), remote: "0".repeat(40) }),
  ).toBeInstanceOf(Error)
})
