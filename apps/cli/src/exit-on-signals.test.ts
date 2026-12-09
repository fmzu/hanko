import { expect, test } from "bun:test"
import { exitOnSignals } from "@/exit-on-signals"

test("SIGINT と SIGTERM の受け口を1つずつ足す", () => {
  const sigint = process.listenerCount("SIGINT")
  const sigterm = process.listenerCount("SIGTERM")

  exitOnSignals()

  expect(process.listenerCount("SIGINT")).toBe(sigint + 1)
  expect(process.listenerCount("SIGTERM")).toBe(sigterm + 1)
  process.removeAllListeners("SIGINT")
  process.removeAllListeners("SIGTERM")
})
