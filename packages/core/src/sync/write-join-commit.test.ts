import { expect, test } from "bun:test"
import { writeJoinCommit } from "#/sync/write-join-commit"
import { gitText } from "#/git/git-text"
import { makeTempRepo } from "#/test/make-temp-repo"
import { eventChain } from "#/test/event-chain"

test("2つの親を持ち、ファイルの木は空のコミットを作る", async () => {
  const cwd = await makeTempRepo()
  const local = await eventChain({ cwd, parent: null, email: "a@example.com" })
  const remote = await eventChain({ cwd, parent: null, email: "b@example.com" })
  const join = String(await writeJoinCommit({ cwd, local, remote }))

  expect(await gitText({ cwd, args: ["log", "-1", "--format=%P", join], input: null })).toBe(
    `${local} ${remote}`,
  )
  expect(await gitText({ cwd, args: ["ls-tree", join], input: null })).toBe("")
})
