import { expect, test } from "bun:test"
import { closeSync, openSync, readFileSync } from "node:fs"
import { mkdtemp } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { spawnCheckCommand } from "#/check/spawn-check-command"

test("シェルを通さずに起動し、出力と環境変数をログへ書く", async () => {
  const directory = await mkdtemp(join(tmpdir(), "hanko-spawn-"))
  const logPath = join(directory, "log.txt")
  const log = openSync(logPath, "w")
  const command = ["bun", "-e", "console.log(process.env.HANKO_PR_ID, process.cwd())"]

  const child = spawnCheckCommand({ cwd: directory, command, env: { HANKO_PR_ID: "p1" } }, log)
  await child.exited
  closeSync(log)

  expect(child.exitCode).toBe(0)
  expect(readFileSync(logPath, "utf8")).toContain("p1")
})
