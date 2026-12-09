import { expect, test } from "bun:test"
import { checkHankoHistory } from "#/sync/check-hanko-history"
import { gitText } from "#/git/git-text"
import { makeTempRepo } from "#/test/make-temp-repo"
import { eventChain } from "#/test/event-chain"

test("hanko の記録のコミットだけなら true", async () => {
  const cwd = await makeTempRepo()
  const base = await eventChain({ cwd, parent: null, email: "a@example.com" })
  const next = await eventChain({ cwd, parent: base, email: "b@example.com" })

  expect(await checkHankoHistory({ cwd, local: null, remote: next })).toBe(true)
  expect(await checkHankoHistory({ cwd, local: base, remote: next })).toBe(true)
})

test("コードのコミットが混ざっていれば Error", async () => {
  const cwd = await makeTempRepo()

  await gitText({ cwd, args: ["commit", "--quiet", "--allow-empty", "-m", "code"], input: null })
  await Bun.write(`${cwd}/a.txt`, "a")
  await gitText({ cwd, args: ["add", "a.txt"], input: null })
  await gitText({ cwd, args: ["commit", "--quiet", "-m", "file"], input: null })

  const head = String(await gitText({ cwd, args: ["rev-parse", "HEAD"], input: null }))

  expect(await checkHankoHistory({ cwd, local: null, remote: head })).toBeInstanceOf(Error)
})
