import { isLockFile } from "@/diff/is-lock-file"
import { openLineLimit } from "@/diff/open-line-limit"
import type { DiffFile } from "@/diff/types"

/**
 * 最初はたたむファイルに、その理由の短い言葉を付ける（たたまれているのを見落とさないように）。理由が無ければ null。
 * generated は入れ先の `.gitattributes` の linguist-generated（false と書かれていれば、lock ファイルの名前でもたたまない）
 */
export function toFileNote(file: DiffFile, generated: Record<string, boolean>): string | null {
  const path = file.newPath ?? file.oldPath ?? ""
  const flag = generated[path] ?? isLockFile(path)

  if (flag) {
    return "自動で作られるファイル"
  }

  if (file.additions + file.deletions > openLineLimit) {
    return "変更が多いファイル"
  }

  return null
}
