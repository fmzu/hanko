import { expect, test } from "bun:test"
import { cloneTemp } from "@hanko/core/test/clone-temp"
import { makeCheckedRepo } from "@hanko/core/test/make-checked-repo"
import { makeTempRepo } from "@hanko/core/test/make-temp-repo"
import { serveCommand } from "@/commands/serve-command"
import { makeInput } from "@/test/make-input"

test("--once で1回見回り、PR に確認を流す", async () => {
  const repo = await makeCheckedRepo({ "ok.txt": "ok" })
  const server = await cloneTemp(repo.remotePath, "serve@example.com")
  const result = await serveCommand(
    makeInput({ cwd: server, positionals: [], options: { once: true } }),
  )

  expect(result.exitCode).toBe(0)
  expect(result.stdout).toBe(
    `PR ${repo.pr.id.slice(0, 7)}  head ${repo.pr.headSha.slice(0, 7)}  確認: passed\n`,
  )
})

test("間隔が正しくなければ、見回りを始めずに失敗", async () => {
  const repo = await makeCheckedRepo({})
  const result = await serveCommand(
    makeInput({ cwd: repo.cwd, positionals: [], options: { interval: "1" } }),
  )

  expect(result.exitCode).toBe(1)
})

test("--once でも、止められたときに確認のコマンドを止める受け口を足す", async () => {
  const cwd = await makeTempRepo()
  const before = process.listenerCount("SIGINT")

  await serveCommand(makeInput({ cwd, positionals: [], options: { once: true } }))

  expect(process.listenerCount("SIGINT")).toBe(before + 1)
  process.removeAllListeners("SIGINT")
  process.removeAllListeners("SIGTERM")
})
