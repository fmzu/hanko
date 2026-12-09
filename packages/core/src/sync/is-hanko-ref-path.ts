/**
 * `refs/hanko/` の下の名前として正しい形か（`issues/<ID>` か `prs/<ID>`、ID は小文字の16進数32文字）。
 * 置き場から来た名前をそのまま手元に作らないために確かめる。
 * 小文字に限るのは、Windows・macOS では大文字小文字だけ違う ref がぶつかるため。
 */
export function isHankoRefPath(path: string): boolean {
  return /^(issues|prs)\/[0-9a-f]{32}$/.test(path)
}
