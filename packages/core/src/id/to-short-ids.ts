/**
 * 画面や CLI で見せる短い ID を決める（ID → 短い ID）。
 * 7文字から始め、ほかの ID と頭がぶつかるあいだは1文字ずつ伸ばす。
 */
export function toShortIds(ids: ReadonlyArray<string>): ReadonlyMap<string, string> {
  const lengths = Array.from({ length: 26 }, (_, index) => index + 7)
  const shortLength =
    lengths.find(
      (length) => new Set(ids.map((id) => id.slice(0, length))).size === new Set(ids).size,
    ) ?? 32

  return new Map(ids.map((id) => [id, id.slice(0, shortLength)]))
}
