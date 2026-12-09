import { expect, test } from "bun:test"
import { resolveId } from "#/id/resolve-id"

const first = `abcd1${"0".repeat(27)}`
const second = `abcd2${"0".repeat(27)}`

test("頭が1つに決まれば、その ID", () => {
  expect(resolveId("abcd1", [first, second])).toBe(first)
  expect(resolveId("ABCD2", [first, second])).toBe(second)
})

test("2つ以上に当てはまれば Error", () => {
  expect(resolveId("abcd", [first, second])).toBeInstanceOf(Error)
})

test("短すぎる・16進数でない・無いなら Error", () => {
  expect(resolveId("abc", [first])).toBeInstanceOf(Error)
  expect(resolveId("abcd~1", [first])).toBeInstanceOf(Error)
  expect(resolveId("ffff", [first])).toBeInstanceOf(Error)
})
