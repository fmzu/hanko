import { expect, test } from "bun:test"
import { getSyncRemote } from "#/sync/get-sync-remote"
import { gitText } from "#/git/git-text"
import { makeTempRepo } from "#/test/make-temp-repo"

test("設定が無ければ origin", async () => {
  expect(await getSyncRemote(await makeTempRepo())).toBe("origin")
})

test("hanko.remote があればそれを使う", async () => {
  const cwd = await makeTempRepo()

  await gitText({ cwd, args: ["config", "hanko.remote", "share"], input: null })

  expect(await getSyncRemote(cwd)).toBe("share")
})
