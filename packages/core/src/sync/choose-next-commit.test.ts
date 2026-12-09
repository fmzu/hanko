import { expect, test } from "bun:test"
import { chooseNextCommit } from "#/sync/choose-next-commit"
import { gitText } from "#/git/git-text"
import { makeTempRepo } from "#/test/make-temp-repo"
import { eventChain } from "#/test/event-chain"

test("手元に無ければ受け取ったもの", async () => {
  const cwd = await makeTempRepo()
  const remote = await eventChain({ cwd, parent: null, email: "a@example.com" })

  expect(await chooseNextCommit({ cwd, local: null, remote })).toBe(remote)
})

test("手元が同じか進んでいれば何もしない（未送信の記録を捨てない）", async () => {
  const cwd = await makeTempRepo()
  const remote = await eventChain({ cwd, parent: null, email: "a@example.com" })
  const local = await eventChain({ cwd, parent: remote, email: "b@example.com" })

  expect(await chooseNextCommit({ cwd, local: remote, remote })).toBeNull()
  expect(await chooseNextCommit({ cwd, local, remote })).toBeNull()
})

test("手元が遅れていれば受け取ったもの", async () => {
  const cwd = await makeTempRepo()
  const local = await eventChain({ cwd, parent: null, email: "a@example.com" })
  const remote = await eventChain({ cwd, parent: local, email: "b@example.com" })

  expect(await chooseNextCommit({ cwd, local, remote })).toBe(remote)
})

test("分かれていれば、両方を親に持つつなぎのコミット", async () => {
  const cwd = await makeTempRepo()
  const base = await eventChain({ cwd, parent: null, email: "a@example.com" })
  const local = await eventChain({ cwd, parent: base, email: "b@example.com" })
  const remote = await eventChain({ cwd, parent: base, email: "c@example.com" })
  const join = String(await chooseNextCommit({ cwd, local, remote }))

  expect(await gitText({ cwd, args: ["log", "-1", "--format=%P", join], input: null })).toBe(
    `${local} ${remote}`,
  )
})
