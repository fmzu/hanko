import { expect, test } from "bun:test"
import { isHankoRefPath } from "#/sync/is-hanko-ref-path"

const id = "0123456789abcdef0123456789abcdef"

test("issues と prs の正しい ID なら通す", () => {
  expect(isHankoRefPath(`issues/${id}`)).toBe(true)
  expect(isHankoRefPath(`prs/${id}`)).toBe(true)
})

test("ほかの種類・大文字・入れ子・短い ID は通さない", () => {
  expect(isHankoRefPath(`notes/${id}`)).toBe(false)
  expect(isHankoRefPath(`issues/${id.toUpperCase()}`)).toBe(false)
  expect(isHankoRefPath(`issues/${id}/x`)).toBe(false)
  expect(isHankoRefPath("issues/abc")).toBe(false)
})
