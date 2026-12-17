import { expect, test } from "bun:test"
import { isInsideDirectory } from "#/task/is-inside-directory"

test("同じ場所とその中は true、外と名前が似ているだけの隣は false", () => {
  expect(isInsideDirectory("/a/b", "/a/b")).toBe(true)
  expect(isInsideDirectory("/a/b/c/d", "/a/b")).toBe(true)
  expect(isInsideDirectory("/a", "/a/b")).toBe(false)
  expect(isInsideDirectory("/a/bc", "/a/b")).toBe(false)
})
