import { expect, test } from "bun:test"
import { toLogRecord } from "#/store/to-log-record"

test("最初の改行までが SHA、残りが本文", () => {
  expect(toLogRecord('\nabc\n{"a":1}\n\nnext\n')).toEqual({
    commit: "abc",
    body: '{"a":1}\n\nnext',
  })
})

test("本文が無ければ空", () => {
  expect(toLogRecord("abc")).toEqual({ commit: "abc", body: "" })
})
