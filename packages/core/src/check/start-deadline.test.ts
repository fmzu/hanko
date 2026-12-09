import { expect, test } from "bun:test"
import { startDeadline } from "#/check/start-deadline"

test.skipIf(process.platform === "win32")(
  "TERM を無視するコマンドも、猶予のあと KILL で止める",
  async () => {
    const child = Bun.spawn(["sh", "-c", "trap '' TERM; sleep 30"], {
      stdin: "ignore",
      detached: true,
    })
    const deadline = startDeadline({ child, timeoutMs: 100, killGraceMs: 200 })
    const startedAt = performance.now()

    await child.exited
    deadline.cancel()

    expect(deadline.state.reached).toBe(true)
    expect(child.signalCode).toBe("SIGKILL")
    expect(performance.now() - startedAt).toBeLessThan(5000)
  },
)

test("時間内に終われば何も送らない", async () => {
  const child = Bun.spawn([process.execPath, "-e", ""], { stdin: "ignore", detached: true })
  const deadline = startDeadline({ child, timeoutMs: 5000, killGraceMs: 5000 })

  expect(await child.exited).toBe(0)
  deadline.cancel()
  expect(deadline.state.reached).toBe(false)
})
