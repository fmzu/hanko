import { getPr } from "@hanko/core/pr/get-pr"
import { formatPrDetail } from "@/output/format-pr-detail"
import { readShownCheck } from "@/read-shown-check"
import { resolveEntityArgument } from "@/resolve-entity-argument"
import { toFailure } from "@/output/to-failure"
import { toSkippedWarnings } from "@/output/to-skipped-warnings"
import { toSuccess } from "@/output/to-success"
import type { CliInput, CliResult } from "@/types"

/** `hanko pr show <ID>`。今の head に対する確認の結果も出す（読むだけ。流すのは serve） */
export async function prShowCommand(input: CliInput): Promise<CliResult> {
  const resolved = await resolveEntityArgument(input, "prs")

  if (resolved instanceof Error) {
    return toFailure(input.options, resolved)
  }

  const pr =
    (await getPr({ cwd: input.cwd, prId: resolved.id })) ??
    new Error(`PR が見つからない: ${resolved.id}`)

  if (pr instanceof Error) {
    return toFailure(input.options, pr)
  }

  const shown = await readShownCheck(input.cwd, pr)

  return toSuccess(input.options, {
    data: { pr, check: shown.check },
    text: formatPrDetail(pr, shown.check),
    warnings: [...resolved.warnings, ...toSkippedWarnings("PR", [pr]), ...shown.warnings],
  })
}
