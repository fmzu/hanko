import { expect, test } from "bun:test"
import { toDiffLines } from "@/diff/to-diff-lines"

test("消した行は前の番号だけ、足した行は後の番号だけ進める", () => {
  const lines = toDiffLines([" a", "-b", "+c", "+d", " e"], { oldStart: 5, newStart: 7 })

  expect(lines.map((line) => [line.kind, line.oldNumber, line.newNumber])).toEqual([
    ["context", 5, 7],
    ["remove", 6, null],
    ["add", null, 8],
    ["add", null, 9],
    ["context", 7, 10],
  ])
})
