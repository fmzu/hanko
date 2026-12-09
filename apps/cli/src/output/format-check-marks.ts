import type { CheckMarks } from "@hanko/core/check/types"

/** 確認をすり抜けるのに使えるものを触った目印を、人が読む言葉にする。何も触っていなければ null */
export function formatCheckMarks(marks: CheckMarks): string | null {
  const labels = [
    marks.touchesTests ? "テストを変えた" : null,
    marks.touchesCheckConfig ? "確認の設定を変えた" : null,
    marks.touchesScripts ? "package.json の scripts を変えた" : null,
  ].filter((label) => label !== null)

  if (labels.length === 0) {
    return null
  }

  return `  目印: ${labels.join("・")}`
}
