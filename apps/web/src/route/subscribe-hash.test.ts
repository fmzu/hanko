import { expect, test } from "bun:test"
import { subscribeHash } from "@/route/subscribe-hash"

test("# が変わったら知らせ、やめたら知らせない", () => {
  const calls: Array<string> = []
  const unsubscribe = subscribeHash(() => calls.push("変わった"))

  window.dispatchEvent(new HashChangeEvent("hashchange"))
  unsubscribe()
  window.dispatchEvent(new HashChangeEvent("hashchange"))

  expect(calls).toEqual(["変わった"])
})
