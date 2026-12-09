import type { DiffLine } from "@/diff/types"

/** ひとまとまりの本文の行に、種類と前・後の行番号を付ける */
export function toDiffLines(
  lines: ReadonlyArray<string>,
  start: { oldStart: number; newStart: number },
): ReadonlyArray<DiffLine> {
  const next = { old: start.oldStart, new: start.newStart }
  const diffLines: Array<DiffLine> = []

  for (const line of lines) {
    const text = line.slice(1)
    if (line.startsWith("\\")) {
      diffLines.push({ kind: "note", text: line, oldNumber: null, newNumber: null })
    }
    if (line.startsWith("+")) {
      diffLines.push({ kind: "add", text, oldNumber: null, newNumber: next.new++ })
    }
    if (line.startsWith("-")) {
      diffLines.push({ kind: "remove", text, oldNumber: next.old++, newNumber: null })
    }
    if (line.startsWith(" ")) {
      diffLines.push({ kind: "context", text, oldNumber: next.old++, newNumber: next.new++ })
    }
  }

  return diffLines
}
