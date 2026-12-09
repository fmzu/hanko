import { expect, test } from "bun:test"
import { parseInterval } from "@/parse-interval"

test("無ければ30秒、指定があればその秒数", () => {
  expect(parseInterval(null)).toBe(30000)
  expect(parseInterval("60")).toBe(60000)
})

test("範囲の外・整数でない値は Error", () => {
  for (const text of ["4", "3601", "1.5", "abc", ""]) {
    expect(parseInterval(text)).toBeInstanceOf(Error)
  }
})
