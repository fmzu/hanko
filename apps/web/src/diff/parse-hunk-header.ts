/** `@@ -12,3 +14,5 @@ 関数名` から、前と後の最初の行番号を読む。形が違えば null */
export function parseHunkHeader(line: string): { oldStart: number; newStart: number } | null {
  const match = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/.exec(line)

  if (match === null) {
    return null
  }

  return { oldStart: Number(match[1]), newStart: Number(match[2]) }
}
