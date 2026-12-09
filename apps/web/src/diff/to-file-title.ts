import type { DiffFile } from "@/diff/types"

/** ファイルの見出し。足した・消したファイルはそう添える */
export function toFileTitle(file: DiffFile): string {
  if (file.oldPath === null) {
    return `${file.newPath ?? ""}（新しいファイル）`
  }

  if (file.newPath === null) {
    return `${file.oldPath}（消したファイル）`
  }

  if (file.oldPath !== file.newPath) {
    return `${file.oldPath} → ${file.newPath}`
  }

  return file.newPath
}
