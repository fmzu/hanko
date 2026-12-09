import { expect, test } from "bun:test"
import { gitText } from "@hanko/core/git/git-text"
import { makeTempRemote } from "@hanko/core/test/make-temp-remote"
import { initCommand } from "@/commands/init-command"
import { makeInput } from "@/test/make-input"
import { makeSyncedClones } from "@/test/make-synced-clones"

test("origin に hanko の refspec を足す", async () => {
  const clones = await makeSyncedClones()
  const result = await initCommand(makeInput({ cwd: clones.alice, positionals: [], options: {} }))
  const refspecs = await gitText({
    cwd: clones.alice,
    args: ["config", "--get-all", "remote.origin.fetch"],
    input: null,
  })

  expect(result.exitCode).toBe(0)
  expect(refspecs).toContain("+refs/hanko/*:refs/hanko-remotes/origin/*")
})

test("--remote を付けると、その remote を以後使うように覚える", async () => {
  const clones = await makeSyncedClones()

  await gitText({
    cwd: clones.alice,
    args: ["remote", "add", "share", await makeTempRemote()],
    input: null,
  })
  await initCommand(makeInput({ cwd: clones.alice, positionals: [], options: { remote: "share" } }))

  expect(await gitText({ cwd: clones.alice, args: ["config", "hanko.remote"], input: null })).toBe(
    "share",
  )
})

test("登録されていない remote なら失敗し、何も覚えない", async () => {
  const clones = await makeSyncedClones()
  const result = await initCommand(
    makeInput({ cwd: clones.alice, positionals: [], options: { remote: "nowhere" } }),
  )

  expect(result.exitCode).toBe(1)
  expect(
    await gitText({ cwd: clones.alice, args: ["config", "hanko.remote"], input: null }),
  ).toBeInstanceOf(Error)
})
