import { expect, test } from "bun:test"
import { toShortIds } from "#/id/to-short-ids"

test("ぶつからなければ7文字", () => {
  const ids = ["a".repeat(32), "b".repeat(32)]

  expect(toShortIds(ids)).toEqual(
    new Map([
      [ids[0] ?? "", "a".repeat(7)],
      [ids[1] ?? "", "b".repeat(7)],
    ]),
  )
})

test("頭がぶつかるあいだは伸ばす", () => {
  const left = `${"a".repeat(8)}${"0".repeat(24)}`
  const right = `${"a".repeat(8)}${"1".repeat(24)}`
  const shorts = toShortIds([left, right])

  expect(shorts.get(left)).toBe(`${"a".repeat(8)}0`)
  expect(shorts.get(right)).toBe(`${"a".repeat(8)}1`)
})

test("空なら空", () => {
  expect(toShortIds([])).toEqual(new Map())
})
