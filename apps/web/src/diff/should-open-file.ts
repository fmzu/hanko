import { toFileNote } from "@/diff/to-file-note"
import type { DiffFile } from "@/diff/types"

/** これより多くのファイルが変わったら、最初は全部たたむ（開いたまま並ぶと見通せないため） */
const openFileLimit = 10

/** 差分の1ファイルを、最初から開いておくか。数が多い・大きい・自動で作られるファイルなら、たたんでおく */
export function shouldOpenFile(
  file: DiffFile,
  fileCount: number,
  generated: Record<string, boolean>,
): boolean {
  if (fileCount > openFileLimit) {
    return false
  }

  return toFileNote(file, generated) === null
}
