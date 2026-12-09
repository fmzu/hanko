import type { Issue } from "@hanko/core/issue/types"
import { toOneLine } from "@/output/to-one-line"
import { toSafeText } from "@/output/to-safe-text"

/** 一覧の1行。短い ID・開いているか・題・コメントの数 */
export function formatIssueLine(issue: Issue, shortId: string): string {
  const state = issue.isClosed ? "closed" : "open  "

  return `${shortId}  ${state}  ${toOneLine(toSafeText(issue.title))}  (コメント ${issue.comments.length})`
}
