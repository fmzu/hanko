import { expect, test } from "bun:test"
import { join } from "node:path"

/** テスト用に、ソースの入口を別のプロセスで動かす */
async function runSource(args: ReadonlyArray<string>) {
  const child = Bun.spawn([process.execPath, join(import.meta.dir, "main.ts"), ...args], {
    stdout: "pipe",
    stderr: "pipe",
  })

  return { exitCode: await child.exited, stdout: await new Response(child.stdout).text() }
}

test("結果を書き、終了コードを決める", async () => {
  const help = await runSource(["--help"])
  const unknown = await runSource(["no-such-command"])

  expect(help.exitCode).toBe(0)
  expect(help.stdout).toContain("hanko")
  expect(unknown.exitCode).toBe(1)
})
