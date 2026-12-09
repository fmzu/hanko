import { expect, test } from "bun:test"
import { getCommit } from "#/git/get-commit"
import { makeTempRepo } from "#/test/make-temp-repo"
import { eventChain } from "#/test/event-chain"

test("コミットならそのまま返す", async () => {
  const cwd = await makeTempRepo()
  const commit = await eventChain({ cwd, parent: null, email: "a@example.com" })

  expect(await getCommit({ cwd, revision: commit })).toBe(commit)
})

test("無い・コミットでないなら Error", async () => {
  const cwd = await makeTempRepo()
  const tree = "4b825dc642cb6eb9a060e54bf8d69288fbee4904"

  expect(await getCommit({ cwd, revision: "0".repeat(40) })).toBeInstanceOf(Error)
  expect(await getCommit({ cwd, revision: tree })).toBeInstanceOf(Error)
})
