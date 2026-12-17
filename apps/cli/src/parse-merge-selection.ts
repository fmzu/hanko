/**
 * 一覧から入れるものを選んだ答えを読む。空白区切りの番号（1 から数える）か、全部を表す a。
 * 空の答え・入力の終わり（null）は「選ばなかった」で空の配列。番号の外・重複・読めない言葉は Error。
 * 選んだ順に返す（マージは選んだ順に入れるため）。
 */
export function parseMergeSelection<T>(
  answer: string | null,
  items: ReadonlyArray<T>,
): ReadonlyArray<T> | Error {
  const words = (answer ?? "").split(/\s+/).filter((word) => word !== "")

  if (words.length === 0) {
    return []
  }

  if (words.length === 1 && words[0] === "a") {
    return items
  }

  const picked: Array<T> = []

  for (const word of words) {
    const item = /^[1-9][0-9]*$/.test(word) ? items[Number(word) - 1] : undefined

    if (item === undefined || picked.includes(item)) {
      return new Error(`選べない番号: ${word}（1〜${items.length} を空白で区切るか、全部なら a）`)
    }

    picked.push(item)
  }

  return picked
}
