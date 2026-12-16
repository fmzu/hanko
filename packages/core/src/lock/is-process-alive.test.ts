import { expect, test } from "bun:test"
import { isProcessAlive } from "#/lock/is-process-alive"
import { findDeadPid } from "#/test/find-dead-pid"

test("動いているプロセスは true、終わったプロセスは false", async () => {
  expect(isProcessAlive(process.pid)).toBe(true)
  expect(isProcessAlive(await findDeadPid())).toBe(false)
})
