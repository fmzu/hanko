import { isLockFile } from "@/diff/is-lock-file"
import type { DiffFile } from "@/diff/types"
import { openLineLimit } from "@/diff/open-line-limit"

/** 最初はたたむファイルに、その理由の短い言葉を付ける（たたまれているのを見落とさないように）。理由が無ければ null */
export function toFileNote(file: DiffFile): string | null {
  if (isLockFile(file.newPath ?? file.oldPath ?? "")) {
    return "自動で作られるファイル"
  }

  if (file.additions + file.deletions > openLineLimit) {
    return "変更が多いファイル"
  }

  return null
}
