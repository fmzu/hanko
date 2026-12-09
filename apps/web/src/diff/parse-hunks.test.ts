import { expect, test } from "bun:test"
import { parseHunks } from "@/diff/parse-hunks"

test("@@ ごとにまとまりを分ける", () => {
  const hunks = parseHunks(["@@ -1 +1 @@", "-a", "+b", "@@ -9 +9,2 @@", " x", "+y"])

  expect(hunks.map((hunk) => hunk.lines.length)).toEqual([2, 2])
  expect(hunks[1]?.lines[1]).toEqual({ kind: "add", text: "y", oldNumber: null, newNumber: 10 })
})
