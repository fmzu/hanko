import { expect, test } from "bun:test"
import { addHankoRefspec } from "#/sync/add-hanko-refspec"
import { gitText } from "#/git/git-text"
import { makeTempRemote } from "#/test/make-temp-remote"
import { cloneTemp } from "#/test/clone-temp"
import { makeTempRepo } from "#/test/make-temp-repo"

test("refspec を1つだけ足す（何度呼んでも増えない）", async () => {
  const cwd = await cloneTemp(await makeTempRemote(), "a@example.com")

  expect(await addHankoRefspec({ cwd, remote: "origin" })).toBe(true)
  expect(await addHankoRefspec({ cwd, remote: "origin" })).toBe(true)

  const specs = await gitText({
    cwd,
    args: ["config", "--get-all", "remote.origin.fetch"],
    input: null,
  })

  expect(String(specs).split("\n")).toEqual([
    "+refs/heads/*:refs/remotes/origin/*",
    "+refs/hanko/*:refs/hanko-remotes/origin/*",
  ])
})

test("無い remote なら Error", async () => {
  const cwd = await makeTempRepo()

  expect(await addHankoRefspec({ cwd, remote: "origin" })).toBeInstanceOf(Error)
})
