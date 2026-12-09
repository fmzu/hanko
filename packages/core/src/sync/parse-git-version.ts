/**
 * `git --version` の出力から、版の数字（大・中）を取り出す。
 * Windows の `git version 2.45.1.windows.1` のような後ろの飾りは読み飛ばす。読めなければ null。
 */
export function parseGitVersion(text: string): { major: number; minor: number } | null {
  const matched = /git version (\d+)\.(\d+)/.exec(text)

  if (matched === null) {
    return null
  }

  return { major: Number(matched[1]), minor: Number(matched[2]) }
}
