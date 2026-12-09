import { expect, test } from "bun:test"
import { toTitleMap } from "@/merge/to-title-map"

test("id ごとに題名を引ける", () => {
  const map = toTitleMap([
    { id: "a1", title: "ログインを直す" },
    { id: "b2", title: "検索を足す" },
  ])
  expect(map).toEqual({ a1: "ログインを直す", b2: "検索を足す" })
})

test("空なら空の表", () => {
  expect(toTitleMap([])).toEqual({})
})
