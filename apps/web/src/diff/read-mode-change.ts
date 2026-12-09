/** `old mode 100644`・`new mode 100755` の行から、ファイルのモード（実行できるかなど）の変わり方を読む。変わっていなければ null */
export function readModeChange(
  headers: ReadonlyArray<string>,
): { old: string; new: string } | null {
  const oldMode = headers.find((line) => line.startsWith("old mode "))
  const newMode = headers.find((line) => line.startsWith("new mode "))

  if (oldMode === undefined || newMode === undefined) {
    return null
  }

  return { old: oldMode.slice("old mode ".length), new: newMode.slice("new mode ".length) }
}
