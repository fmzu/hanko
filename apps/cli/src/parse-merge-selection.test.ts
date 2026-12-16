import { expect, test } from "bun:test"
import { parseMergeSelection } from "@/parse-merge-selection"

const items = ["A", "B", "C"]

test("番号を選んだ順に返す。a は全部", () => {
  expect(parseMergeSelection("3 1", items)).toEqual(["C", "A"])
  expect(parseMergeSelection("  2  ", items)).toEqual(["B"])
  expect(parseMergeSelection("a", items)).toEqual(items)
})

test("空の答えと入力の終わりは、何も選ばない", () => {
  expect(parseMergeSelection("", items)).toEqual([])
  expect(parseMergeSelection("   ", items)).toEqual([])
  expect(parseMergeSelection(null, items)).toEqual([])
})

test("番号の外・0・重複・読めない言葉・a と番号の混ぜ書きは Error", () => {
  for (const answer of ["4", "0", "1 1", "x", "1 a", "-1", "1.5"]) {
    expect(parseMergeSelection(answer, items)).toBeInstanceOf(Error)
  }
})
