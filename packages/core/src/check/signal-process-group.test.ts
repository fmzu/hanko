import { expect, test } from "bun:test"
import { signalProcessGroup } from "#/check/signal-process-group"

test("動いているコマンドを止める", async () => {
  const child = Bun.spawn([process.execPath, "-e", "setTimeout(() => {}, 30000)"], {
    stdin: "ignore",
    detached: true,
  })

  signalProcessGroup(child, "SIGKILL")

  await child.exited
  expect(child.signalCode).toBe("SIGKILL")
})

test("もう終わったコマンドに送っても例外にしない", async () => {
  const child = Bun.spawn([process.execPath, "-e", ""], { stdin: "ignore", detached: true })

  await child.exited

  expect(() => signalProcessGroup(child, "SIGKILL")).not.toThrow()
})
