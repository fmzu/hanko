import { expect, test } from "bun:test"
import { prRef } from "#/pr/pr-ref"

test("PR の ref の名前", () => {
  expect(prRef("a".repeat(32))).toBe(`refs/hanko/prs/${"a".repeat(32)}`)
})
