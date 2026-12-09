import { expect, test } from "bun:test"
import { newId } from "#/id/new-id"

test("ID は32文字の16進数", () => {
  expect(newId()).toMatch(/^[0-9a-f]{32}$/)
})

test("続けて作っても同じ ID にならない", () => {
  const ids = new Set(Array.from({ length: 1000 }, () => newId()))

  expect(ids.size).toBe(1000)
})
