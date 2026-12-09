import type { Pr } from "@hanko/core/pr/types"
import { toOneLine } from "@/output/to-one-line"
import { toSafeText } from "@/output/to-safe-text"

/** 一覧の1行。短い ID・（開いていなければ状態）・元 → 入れ先・題・レビューとコメントの数 */
export function formatPrLine(pr: Pr, shortId: string): string {
  const branches = `${pr.sourceBranch} → ${pr.targetBranch}`
  const title = toOneLine(toSafeText(pr.title))

  const state = pr.state === "open" ? "" : `[${pr.state}]  `

  return `${shortId}  ${state}${toOneLine(toSafeText(branches))}  ${title}  (レビュー ${pr.reviews.length}・コメント ${pr.comments.length})`
}
