import { expect, test } from "bun:test"
import { mkdtemp } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { runSetup } from "#/check/run-setup"

const bun = process.execPath

test("全部流し、ログの名前に番号を使う", async () => {
  const directory = await mkdtemp(join(tmpdir(), "hanko-setup-"))
  const runs = await runSetup({
    directory,
    resultDir: directory,
    env: {},
    setup: [
      [bun, "-e", ""],
      [bun, "-e", ""],
    ],
  })

  expect(runs.map((run) => [run.name, run.kind, run.passed, run.logFile])).toEqual([
    ["setup 1", "setup", true, "setup-1.log"],
    ["setup 2", "setup", true, "setup-2.log"],
  ])
})

test("1つ落ちたら、残りは流さない", async () => {
  const directory = await mkdtemp(join(tmpdir(), "hanko-setup-"))
  const runs = await runSetup({
    directory,
    resultDir: directory,
    env: {},
    setup: [
      [bun, "-e", "process.exit(1)"],
      [bun, "-e", ""],
    ],
  })

  expect(runs.map((run) => run.passed)).toEqual([false])
})
