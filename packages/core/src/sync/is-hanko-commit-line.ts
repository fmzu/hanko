/**
 * `git log --format="%T %P"` の1行が、hanko の記録のコミットか（ファイルの木が空で、親は2つまで）。
 * 出来事のコミットは親が1つまで、つなぎのコミットは親が2つ。
 */
export function isHankoCommitLine(line: string, emptyTree: string): boolean {
  const parts = line.trim().split(" ")

  return parts[0] === emptyTree && parts.length <= 3
}
