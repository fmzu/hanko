import { expect, test } from "bun:test"
import { parseJson } from "#/event/parse-json"

test("JSON を読める", () => {
  expect(parseJson('{"a":1}')).toEqual({ value: { a: 1 } })
})

test("読めなければ Error を返す", () => {
  expect(parseJson("{")).toBeInstanceOf(Error)
})
