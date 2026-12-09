import { expect, test } from "bun:test"
import { mkdtemp } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { runChecks } from "#/check/run-checks"

const bun = process.execPath
const pass = [bun, "-e", "process.exit(0)"]
const fail = [bun, "-e", "process.exit(1)"]

/** テスト用の作業場所 */
async function makePlace(): Promise<{
  directory: string
  resultDir: string
  env: Record<string, string>
}> {
  const directory = await mkdtemp(join(tmpdir(), "hanko-checks-"))

  return { directory, resultDir: directory, env: {} }
}

test("準備が通れば確認を全部流す。1つ落ちても残りも流す", async () => {
  const config = {
    setup: [pass],
    checks: [
      { name: "a", kind: "test" as const, command: fail, timeoutSeconds: 10 },
      { name: "b", kind: "review" as const, command: pass, timeoutSeconds: 10 },
    ],
  }
  const runs = await runChecks({ ...(await makePlace()), config })

  expect(runs.map((run) => [run.kind, run.name, run.passed, run.logFile])).toEqual([
    ["setup", "setup 1", true, "setup-1.log"],
    ["test", "a", false, "check-1.log"],
    ["review", "b", true, "check-2.log"],
  ])
})

test("準備が落ちたら確認は流さない", async () => {
  const config = {
    setup: [fail, pass],
    checks: [{ name: "a", kind: "test" as const, command: pass, timeoutSeconds: 10 }],
  }
  const runs = await runChecks({ ...(await makePlace()), config })

  expect(runs.map((run) => run.name)).toEqual(["setup 1"])
})
