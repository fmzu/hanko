import { expect, test } from "bun:test"
import { toLockWaitMessage } from "@/to-lock-wait-message"

test("待っている相手の目的と pid を出す", () => {
  const holder = { pid: 42, hostname: "h", purpose: "patrol", startedAt: "t" } as const

  expect(toLockWaitMessage(holder)).toContain("見回りが終わるのを待っている（pid 42")
  expect(toLockWaitMessage({ ...holder, purpose: "merge" })).toContain("マージが終わるのを")
})

test("持ち主が分からなければ pid を出さない", () => {
  expect(toLockWaitMessage(null)).toBe("ほかの処理が終わるのを待っている（Ctrl+C でやめる）\n")
})
