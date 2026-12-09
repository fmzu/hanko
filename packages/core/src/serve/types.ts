import type { CheckResult } from "#/check/types"

/** serve が PR 1件にしたこと。画面とログに出す */
export type ServedPr = {
  prId: string
  headSha: string | null
  headMoved: boolean
  result: CheckResult | null
  ranCheck: boolean
  /** 外でマージされていたのを見つけ、マージ済みにした */
  merged: boolean
  error: string | null
}

/** serve の見回り1回分の報告 */
export type ServeReport = {
  warnings: ReadonlyArray<string>
  prs: ReadonlyArray<ServedPr>
}
