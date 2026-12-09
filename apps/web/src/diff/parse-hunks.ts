import { parseHunkHeader } from "@/diff/parse-hunk-header"
import { toDiffLines } from "@/diff/to-diff-lines"
import type { DiffHunk } from "@/diff/types"

/** 1ファイルの本文（最初の `@@` から）を、まとまりごとに分ける */
export function parseHunks(lines: ReadonlyArray<string>): ReadonlyArray<DiffHunk> {
  const hunks: Array<{ header: string; body: Array<string> }> = []
  for (const line of lines) {
    if (parseHunkHeader(line) !== null) {
      hunks.push({ header: line, body: [] })
      continue
    }
    hunks.at(-1)?.body.push(line)
  }
  return hunks.map((hunk) => ({
    header: hunk.header,
    lines: toDiffLines(hunk.body, parseHunkHeader(hunk.header) ?? { oldStart: 1, newStart: 1 }),
  }))
}
