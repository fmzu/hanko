import { expect, test } from "bun:test"
import { initSync } from "#/sync/init-sync"
import { makeTempRemote } from "#/test/make-temp-remote"
import { cloneTemp } from "#/test/clone-temp"
import { makeTempRepo } from "#/test/make-temp-repo"

test("clone したリポジトリを準備できる", async () => {
  const cwd = await cloneTemp(await makeTempRemote(), "a@example.com")

  expect(await initSync({ cwd, remote: "origin" })).toBe(true)
})

test("remote が無ければ Error", async () => {
  expect(await initSync({ cwd: await makeTempRepo(), remote: "origin" })).toBeInstanceOf(Error)
})
