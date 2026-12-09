import { expect, test } from "bun:test"
import { gitText } from "@hanko/core/git/git-text"
import { makeTempRepo } from "@hanko/core/test/make-temp-repo"
import { saveRemoteOption } from "@/save-remote-option"
import { makeInput } from "@/test/make-input"

test("--remote が無ければ何も覚えない", async () => {
  const cwd = await makeTempRepo()

  expect(await saveRemoteOption(makeInput({ cwd, positionals: [], options: {} }))).toBe(true)
  expect(await gitText({ cwd, args: ["config", "hanko.remote"], input: null })).toBeInstanceOf(
    Error,
  )
})

test("登録されていない remote なら Error", async () => {
  const cwd = await makeTempRepo()

  expect(
    await saveRemoteOption(makeInput({ cwd, positionals: [], options: { remote: "nowhere" } })),
  ).toBeInstanceOf(Error)
})
