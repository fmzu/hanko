/**
 * 人や AI が打った ID（短くてもよい）を、ある ID の中から1つに決める。
 * 4文字より短い・当てはまらない・2つ以上に当てはまるときは Error。
 */
export function resolveId(text: string, ids: ReadonlyArray<string>): string | Error {
  const prefix = text.trim().toLowerCase()
  const matched = ids.filter((id) => id.startsWith(prefix))

  if (!/^[0-9a-f]{4,32}$/.test(prefix) || matched.length === 0) {
    return new Error(`見つからない ID: ${text}`)
  }

  if (matched.length > 1) {
    return new Error(`ID ${text} は ${matched.length} 件に当てはまる。もっと長く指定してください`)
  }

  return String(matched[0])
}
