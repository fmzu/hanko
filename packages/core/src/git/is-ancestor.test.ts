import { expect, test } from "bun:test"
import { isAncestor } from "#/git/is-ancestor"
import { GitError } from "#/git/git-error"
import { makeTempRepo } from "#/test/make-temp-repo"
import { eventChain } from "#/test/event-chain"

test("親は子の祖先、子は親の祖先ではない", async () => {
  const cwd = await makeTempRepo()
  const parent = await eventChain({ cwd, parent: null, email: "a@example.com" })
  const child = await eventChain({ cwd, parent, email: "b@example.com" })

  expect(await isAncestor({ cwd, ancestor: parent, descendant: child })).toBe(true)
  expect(await isAncestor({ cwd, ancestor: child, descendant: parent })).toBe(false)
  expect(await isAncestor({ cwd, ancestor: child, descendant: child })).toBe(true)
})

test("無いコミットなら GitError", async () => {
  const cwd = await makeTempRepo()

  expect(
    await isAncestor({ cwd, ancestor: "0".repeat(40), descendant: "0".repeat(40) }),
  ).toBeInstanceOf(GitError)
})
