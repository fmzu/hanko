import type { PrCheck } from "@hanko/core/check/types"
import type { Pr } from "@hanko/core/pr/types"
import { formatCheckSummary } from "@/output/format-check-summary"
import { formatEntries } from "@/output/format-entries"
import { formatPrHeader } from "@/output/format-pr-header"
import { indentText } from "@/output/indent-text"
import { toSafeText } from "@/output/to-safe-text"

/**
 * PR 1件を人が読む形にする。ほかの人が書いた文字は toSafeText を通し、
 * 本文・レビュー・コメントは字下げして、区切りの行を偽装できないようにする。
 * check は今の head に対する確認（読めなかったときは null で、出さない）。
 */
export function formatPrDetail(pr: Pr, check: PrCheck | null): string {
  const reviews = formatEntries(
    "レビュー",
    pr.reviews.map((review) => ({ ...review, heading: `[${review.verdict}]` })),
  )
  const comments = formatEntries(
    "コメント",
    pr.comments.map((comment) => ({ ...comment, heading: "" })),
  )

  return toSafeText(
    [
      formatPrHeader(pr),
      indentText(pr.body === "" ? "（本文なし）" : pr.body),
      check === null ? null : formatCheckSummary(check),
      reviews,
      comments,
    ]
      .filter((part) => part !== null)
      .join("\n\n"),
  )
}
