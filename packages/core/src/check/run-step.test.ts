import { expect, test } from "bun:test"
import { mkdtemp } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { runStep } from "#/check/run-step"

test("終了コード 0 なら合格。ログは結果のフォルダに書く", async () => {
  const directory = await mkdtemp(join(tmpdir(), "hanko-step-"))
  const run = await runStep({
    directory,
    resultDir: directory,
    env: {},
    name: "t",
    kind: "test",
    command: [process.execPath, "-e", "console.log('ok')"],
    timeoutSeconds: 10,
    logFile: "check-1.log",
  })

  expect(run).toMatchObject({
    name: "t",
    kind: "test",
    exitCode: 0,
    passed: true,
    timedOut: false,
    logFile: "check-1.log",
  })
  expect(await Bun.file(join(directory, "check-1.log")).text()).toContain("ok")
})
