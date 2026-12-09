/** JSON の文字列を読む。読めなければ例外にせず Error を返す */
export function parseJson(text: string): { value: unknown } | Error {
  try {
    return { value: JSON.parse(text) }
  } catch (error) {
    return new Error(`JSON が読めない: ${String(error)}`)
  }
}
