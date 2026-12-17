import { expect, test } from "bun:test"
import { hostname } from "node:os"
import { makeTempRepo } from "@hanko/core/test/make-temp-repo"
import { writeProcessLockFile } from "@hanko/core/test/write-process-lock-file"
import { serveOnceCommand } from "@/serve-once-command"
import { makeInput } from "@/test/make-input"

test("1回見回り、受け取れなかったことを注意として出す", async () => {
  const cwd = await makeTempRepo()
  const result = await serveOnceCommand(makeInput({ cwd, positionals: [], options: {} }))

  expect(result.exitCode).toBe(0)
  expect(result.stdout).toContain("注意: ブランチを受け取れない")
})

test("別のプロセスがマージの鍵を持っていれば、見回らずに断る", async () => {
  const cwd = await makeTempRepo()

  await writeProcessLockFile(cwd, {
    pid: process.pid,
    hostname: hostname(),
    purpose: "merge",
    startedAt: new Date().toISOString(),
  })

  const result = await serveOnceCommand(makeInput({ cwd, positionals: [], options: {} }))

  expect(result.exitCode).toBe(1)
  expect(result.stderr).toContain("ほかでマージ中")
})
