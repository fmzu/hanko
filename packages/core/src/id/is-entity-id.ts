/**
 * Issue・PR の ID として正しい形か（newId が作る32文字の小文字16進数）。
 * ref の名前に入れる前に確かめる。`abc~1` のような git の書き方や、大文字小文字だけ違う ID を入れないため。
 */
export function isEntityId(text: string): boolean {
  return /^[0-9a-f]{32}$/.test(text)
}
