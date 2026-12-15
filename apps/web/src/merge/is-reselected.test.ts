import { expect, test } from "bun:test"
import { isReselected } from "@/merge/is-reselected"

test("何も選んでいないか、同じ PR を同じ順で選んでいれば選び直していない", () => {
  expect(isReselected(["a1", "b2"], [])).toBe(false)
  expect(isReselected(["a1", "b2"], ["a1", "b2"])).toBe(false)
})

test("違う PR か違う順で選んでいれば選び直した", () => {
  expect(isReselected(["a1"], ["b2"])).toBe(true)
  expect(isReselected(["a1", "b2"], ["b2", "a1"])).toBe(true)
})
