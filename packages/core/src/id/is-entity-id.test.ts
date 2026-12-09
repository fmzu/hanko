import { expect, test } from "bun:test"
import { isEntityId } from "#/id/is-entity-id"
import { newId } from "#/id/new-id"

test("newId が作った ID は正しい", () => {
  expect(isEntityId(newId())).toBe(true)
})

test("git の書き方・大文字・長さ違いは正しくない", () => {
  const id = newId()

  expect(isEntityId(`${id}~1`)).toBe(false)
  expect(isEntityId(`${id}@{1}`)).toBe(false)
  expect(isEntityId(id.toUpperCase().replace(/[0-9]/g, "A"))).toBe(false)
  expect(isEntityId(id.slice(0, 7))).toBe(false)
  expect(isEntityId("")).toBe(false)
})
