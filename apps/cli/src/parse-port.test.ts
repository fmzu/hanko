import { expect, test } from "bun:test"
import { parsePort } from "@/parse-port"

test("既定は 7420、範囲の外や数でなければ Error", () => {
  expect(parsePort(null)).toBe(7420)
  expect(parsePort("8080")).toBe(8080)
  expect(parsePort("80")).toBeInstanceOf(Error)
  expect(parsePort("x")).toBeInstanceOf(Error)
})
