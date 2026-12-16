import { expect, test } from "bun:test"
import { toLockWaitMessage } from "@/to-lock-wait-message"

test("待っている相手の目的と pid、鍵の場所を出す", () => {
  const holder = { pid: 42, hostname: "h", purpose: "patrol", startedAt: "t" } as const

  expect(toLockWaitMessage(holder, "/r/.git/hanko/merge.lock")).toContain(
    "見回りが終わるのを待っている（pid 42",
  )
  expect(toLockWaitMessage(holder, "/r/.git/hanko/merge.lock")).toContain(
    "/r/.git/hanko/merge.lock",
  )
  expect(toLockWaitMessage({ ...holder, purpose: "merge" }, "/p")).toContain("マージが終わるのを")
})

test("持ち主が分からなければ pid を出さない", () => {
  expect(toLockWaitMessage(null, "/p")).toBe(
    "ほかの処理が終わるのを待っている（Ctrl+C でやめる。ずっと空かなければ /p を消す）\n",
  )
})
