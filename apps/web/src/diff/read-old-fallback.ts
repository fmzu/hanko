/** `--- ` の行が無いとき（バイナリ・モードだけの変更）の前のパス。足したファイルなら null */
export function readOldFallback(
  headers: ReadonlyArray<string>,
  path: string | null,
): string | null {
  return headers.some((line) => line.startsWith("new file mode")) ? null : path
}
