import type { Issue } from "@hanko/core/issue/types"
import { formatEntries } from "@/output/format-entries"
import { indentText } from "@/output/indent-text"
import { toOneLine } from "@/output/to-one-line"
import { toSafeText } from "@/output/to-safe-text"

/**
 * Issue 1件を人が読む形にする。ほかの人が書いた文字は toSafeText を通す。
 * 本文とコメントは字下げして、本文の中にコメントの区切りを偽装できないようにする。
 */
export function formatIssueDetail(issue: Issue): string {
  const header = [
    `${issue.title}  [${issue.isClosed ? "closed" : "open"}]`,
    `ID: ${issue.id}`,
    `作成: ${issue.author.name} <${issue.author.email}>  ${issue.createdAt}`,
  ]
  const comments = formatEntries(
    "コメント",
    issue.comments.map((comment) => ({ ...comment, heading: "" })),
  )

  return toSafeText(
    [
      header.map(toOneLine).join("\n"),
      indentText(issue.body === "" ? "（本文なし）" : issue.body),
      comments,
    ].join("\n\n"),
  )
}
