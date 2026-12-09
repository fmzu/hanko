import { listPrs } from "@hanko/core/pr/list-prs"
import { pullBeforeRead } from "@hanko/core/sync/pull-before-read"
import { formatPrLine } from "@/output/format-pr-line"
import { toFailure } from "@/output/to-failure"
import { toSkippedWarnings } from "@/output/to-skipped-warnings"
import { toSuccess } from "@/output/to-success"
import { toShownPrs } from "@/to-shown-prs"
import type { CliInput, CliResult } from "@/types"

/** `hanko pr list [--all]`。開いている PR を更新の新しい順に（--all で閉じた・マージ済みも） */
export async function prListCommand(input: CliInput): Promise<CliResult> {
  const pullWarning = await pullBeforeRead(input.cwd)
  const listed = await listPrs(input.cwd)

  if (listed instanceof Error) {
    return toFailure(input.options, listed)
  }

  const shown = toShownPrs(listed, input.options.all)
  const lines = shown.prs.map((pr) => formatPrLine(pr, pr.shortId))
  const emptyListMessage = input.options.all
    ? "PR は無い"
    : "開いている PR は無い（--all で閉じた・マージ済みも出す）"

  return toSuccess(input.options, {
    data: { prs: shown.prs },
    text: lines.length === 0 ? emptyListMessage : lines.join("\n"),
    warnings: [
      ...(pullWarning === null ? [] : [pullWarning]),
      ...shown.failures,
      ...toSkippedWarnings("PR", shown.prs),
    ],
  })
}
