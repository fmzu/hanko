import type { CheckMarks } from "@hanko/core/check/types"

/** 確認をすり抜けるのに使えるものを PR が触っていたら、その目印の言葉を並べる（判定できなかったらそう出す） */
export function toMarkLabels(marks: CheckMarks | null): ReadonlyArray<string> {
  if (marks === null) {
    return ["目印を判定できなかった"]
  }

  const labels: ReadonlyArray<[boolean, string]> = [
    [marks.touchesTests, "テスト書きかえ"],
    [marks.touchesCheckConfig, "設定変更"],
    [marks.touchesScripts, "スクリプト変更"],
  ]

  return labels.filter((entry) => entry[0]).map((entry) => entry[1])
}
