import { expect, test } from "bun:test"
import { mkdtemp } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { makeTempRepo } from "@hanko/core/test/make-temp-repo"
import { runSelectedCommand } from "@/run-selected-command"
import { makeInput } from "@/test/make-input"

test("リポジトリの中なら、選んだコマンドを動かす", async () => {
  const input = makeInput({ cwd: await makeTempRepo(), positionals: [], options: {} })
  const listed = await runSelectedCommand(
    { positionals: ["issue", "list"], options: input.options },
    input,
  )

  expect(listed.exitCode).toBe(0)
})

test("知らないコマンドは、リポジトリを確かめる前に断る", async () => {
  const input = makeInput({
    cwd: await mkdtemp(join(tmpdir(), "hanko-outside-")),
    positionals: [],
    options: {},
  })
  const unknown = await runSelectedCommand({ positionals: ["nope"], options: input.options }, input)

  expect(unknown.stderr).toContain("知らないコマンド")
})

test("リポジトリの外なら、コマンドを動かさずに断る", async () => {
  const input = makeInput({
    cwd: await mkdtemp(join(tmpdir(), "hanko-outside-")),
    positionals: [],
    options: {},
  })
  const listed = await runSelectedCommand(
    { positionals: ["issue", "list"], options: input.options },
    input,
  )

  expect(listed.exitCode).toBe(1)
  expect(listed.stderr).toContain("git のリポジトリの中で動かしてください")
})
