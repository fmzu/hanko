import { addReview } from "@hanko/core/pr/add-review"
import { readReviewDraft } from "@/read-review-draft"
import { resolveEntityWrite } from "@/resolve-entity-write"
import { sendAndReport } from "@/send-and-report"
import { toFailure } from "@/output/to-failure"
import type { CliInput, CliResult } from "@/types"

/**
 * `hanko review add <PR の ID> --verdict <approve|request_changes|comment> [--body …]`。
 * 判定は画面に出すだけで、承認の条件には数えない（条件は serve が流した確認の結果だけ）。
 */
export async function reviewAddCommand(input: CliInput): Promise<CliResult> {
  const draft = await readReviewDraft(input)

  if (draft instanceof Error) {
    return toFailure(input.options, draft)
  }

  const target = await resolveEntityWrite(input, "prs")

  if (target instanceof Error) {
    return toFailure(input.options, target)
  }

  const review = { cwd: input.cwd, prId: target.id, author: target.author, ...draft }
  const event = await addReview(review)

  if (event instanceof Error) {
    return toFailure(input.options, event)
  }

  return sendAndReport(input, {
    data: { prId: target.id, eventId: event.id, verdict: draft.verdict },
    text: `レビューを書いた（${draft.verdict}）`,
    warnings: target.warnings,
  })
}
