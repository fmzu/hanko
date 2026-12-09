import { parseHunks } from "@/diff/parse-hunks"
import { readFilePaths } from "@/diff/read-file-paths"
import { readModeChange } from "@/diff/read-mode-change"
import type { DiffFile } from "@/diff/types"

/** `diff --git` から次のファイルの手前までを1ファイルの差分にする */
export function parseDiffFile(lines: ReadonlyArray<string>): DiffFile {
  const bodyStart = lines.findIndex((line) => line.startsWith("@@"))
  const headers = bodyStart === -1 ? lines : lines.slice(0, bodyStart)
  const hunks = bodyStart === -1 ? [] : parseHunks(lines.slice(bodyStart))
  const all = hunks.flatMap((hunk) => hunk.lines)
  const paths = readFilePaths(headers)

  return {
    oldPath: paths.oldPath,
    newPath: paths.newPath,
    modeChange: readModeChange(headers),
    binary: headers.some((line) => line.startsWith("Binary files ")),
    hunks,
    additions: all.filter((line) => line.kind === "add").length,
    deletions: all.filter((line) => line.kind === "remove").length,
  }
}
