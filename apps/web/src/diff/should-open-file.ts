import { isLockFile } from "@/diff/is-lock-file"
import type { DiffFile } from "@/diff/types"

/** これより多くのファイルが変わったら、最初は全部たたむ（開いたまま並ぶと見通せないため） */
const openFileLimit = 10

/** これより多くの行が変わったファイルは、最初はたたむ（1つで画面が埋まるため） */
const openLineLimit = 400

/** 差分の1ファイルを、最初から開いておくか。数が多い・大きい・lock ファイルなら、たたんでおく */
export function shouldOpenFile(file: DiffFile, fileCount: number): boolean {
  if (fileCount > openFileLimit) {
    return false
  }

  if (file.additions + file.deletions > openLineLimit) {
    return false
  }

  return !isLockFile(file.newPath ?? file.oldPath ?? "")
}
