import { expect, test } from "bun:test"
import { checkRemote } from "#/sync/check-remote"
import { makeTempRemote } from "#/test/make-temp-remote"
import { cloneTemp } from "#/test/clone-temp"

test("登録された remote なら true", async () => {
  const cwd = await cloneTemp(await makeTempRemote(), "a@example.com")

  expect(await checkRemote({ cwd, remote: "origin" })).toBe(true)
})

test("- で始まる名前や、登録されていない名前は Error", async () => {
  const cwd = await cloneTemp(await makeTempRemote(), "a@example.com")

  expect(await checkRemote({ cwd, remote: "--upload-pack=touch pwned" })).toBeInstanceOf(Error)
  expect(await checkRemote({ cwd, remote: "other" })).toBeInstanceOf(Error)
})
