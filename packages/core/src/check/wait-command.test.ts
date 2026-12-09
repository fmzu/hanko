import { expect, test } from "bun:test"
import { waitCommand } from "#/check/wait-command"

test("終了コードを返す", async () => {
  const child = Bun.spawn([process.execPath, "-e", "process.exit(2)"], {
    stdin: "ignore",
    detached: true,
  })

  expect(await waitCommand(child, 10000)).toEqual({ exitCode: 2, timedOut: false })
})

test("時間切れなら exitCode は null で timedOut", async () => {
  const child = Bun.spawn([process.execPath, "-e", "setTimeout(() => {}, 30000)"], {
    stdin: "ignore",
    detached: true,
  })

  expect(await waitCommand(child, 100)).toEqual({ exitCode: null, timedOut: true })
})
