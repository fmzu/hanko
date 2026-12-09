/** `+++ ` の行が無いとき（バイナリ・モードだけの変更）の後のパス。消したファイルなら null */
export function readNewFallback(
  headers: ReadonlyArray<string>,
  path: string | null,
): string | null {
  return headers.some((line) => line.startsWith("deleted file mode")) ? null : path
}
