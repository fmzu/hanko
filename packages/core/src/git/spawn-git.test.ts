import { expect, test } from "bun:test"
import { spawnGit } from "#/git/spawn-git"
import { makeTempRepo } from "#/test/make-temp-repo"

test("標準入力を渡して、出力と終了コードを受け取る", async () => {
  const cwd = await makeTempRepo()
  const output = await spawnGit({ cwd, args: ["hash-object", "--stdin"], input: "hanko\n" })

  expect(output.exitCode).toBe(0)
  expect(output.stdout.trim()).toMatch(/^[0-9a-f]{40,64}$/)
})

test("失敗しても例外にせず、終了コードを返す", async () => {
  const cwd = await makeTempRepo()
  const output = await spawnGit({
    cwd,
    args: ["rev-parse", "--verify", "no-such-ref"],
    input: null,
  })

  expect(output.exitCode).not.toBe(0)
  expect(output.stderr).not.toBe("")
})

test("引数はシェルを通さない", async () => {
  const cwd = await makeTempRepo()
  const output = await spawnGit({
    cwd,
    args: ["config", "hanko.test", "$(echo injected); echo x"],
    input: null,
  })
  const value = await spawnGit({ cwd, args: ["config", "hanko.test"], input: null })

  expect(output.exitCode).toBe(0)
  expect(value.stdout.trim()).toBe("$(echo injected); echo x")
})
