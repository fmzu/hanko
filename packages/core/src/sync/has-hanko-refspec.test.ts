import { expect, test } from "bun:test"
import { hasHankoRefspec } from "#/sync/has-hanko-refspec"
import { addHankoRefspec } from "#/sync/add-hanko-refspec"
import { makeTempRemote } from "#/test/make-temp-remote"
import { cloneTemp } from "#/test/clone-temp"

test("足す前は false、足したあとは true", async () => {
  const cwd = await cloneTemp(await makeTempRemote(), "a@example.com")

  expect(await hasHankoRefspec({ cwd, remote: "origin" })).toBe(false)

  await addHankoRefspec({ cwd, remote: "origin" })

  expect(await hasHankoRefspec({ cwd, remote: "origin" })).toBe(true)
})
