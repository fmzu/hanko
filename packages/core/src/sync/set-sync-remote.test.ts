import { expect, test } from "bun:test"
import { setSyncRemote } from "#/sync/set-sync-remote"
import { getSyncRemote } from "#/sync/get-sync-remote"
import { gitText } from "#/git/git-text"
import { makeTempRepo } from "#/test/make-temp-repo"
import { makeTempRemote } from "#/test/make-temp-remote"

test("登録された remote を覚える", async () => {
  const cwd = await makeTempRepo()

  await gitText({ cwd, args: ["remote", "add", "share", await makeTempRemote()], input: null })

  expect(await setSyncRemote({ cwd, remote: "share" })).toBe(true)
  expect(await getSyncRemote(cwd)).toBe("share")
})

test("登録されていない remote は覚えない", async () => {
  const cwd = await makeTempRepo()

  expect(await setSyncRemote({ cwd, remote: "nowhere" })).toBeInstanceOf(Error)
  expect(await getSyncRemote(cwd)).toBe("origin")
})
