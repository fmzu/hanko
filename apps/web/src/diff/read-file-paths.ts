import { readDiffPath } from "@/diff/read-diff-path"
import { readNewFallback } from "@/diff/read-new-fallback"
import { readOldFallback } from "@/diff/read-old-fallback"
import { splitHeaderPaths } from "@/diff/split-header-paths"

/**
 * 1ファイルの見出しの行から、前と後のパスを読む。ふつうは `---`・`+++` の行から読み、
 * その行が無いとき（バイナリ・モードだけの変更）は `diff --git` の行から読む。
 */
export function readFilePaths(headers: ReadonlyArray<string>): {
  oldPath: string | null
  newPath: string | null
} {
  const minus = headers.find((line) => line.startsWith("--- "))
  const plus = headers.find((line) => line.startsWith("+++ "))
  const fallback = splitHeaderPaths(headers[0] ?? "")
  const oldFallback = readOldFallback(headers, readDiffPath(`--- ${fallback.old}`))
  const newFallback = readNewFallback(headers, readDiffPath(`+++ ${fallback.new}`))
  return {
    oldPath: minus === undefined ? oldFallback : readDiffPath(minus),
    newPath: plus === undefined ? newFallback : readDiffPath(plus),
  }
}
