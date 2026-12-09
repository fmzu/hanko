const named: Record<string, number> = {
  n: 10,
  t: 9,
  '"': 34,
  "\\": 92,
  a: 7,
  b: 8,
  f: 12,
  r: 13,
  v: 11,
}

/** git のパスの `\` に続く部分を、そのバイトにする（`346` のような8進、`n` などの決まった文字） */
export function toEscapeBytes(escape: string): ReadonlyArray<number> {
  if (/^[0-7]{3}$/.test(escape)) {
    return [Number.parseInt(escape, 8)]
  }

  return [named[escape] ?? escape.charCodeAt(0)]
}
