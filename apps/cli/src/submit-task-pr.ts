import { openPr } from "@hanko/core/pr/open-pr"
import { getShortId } from "@/get-short-id"
import { prepareTaskPr } from "@/prepare-task-pr"
import { sendAndReport } from "@/send-and-report"
import { toFailure } from "@/output/to-failure"
import { toPrCreatedView } from "@/output/to-pr-created-view"
import type { CliInput, CliResult } from "@/types"

type Props = {
  remote: string
  branch: string
  issueId: string
  targetBranch: string
  warnings: ReadonlyArray<string>
}

/** 開いている PR がまだ無いときの `task submit`。`pr create` と同じ流れ（元のブランチを送ってから PR を記録）で出す */
export async function submitTaskPr(input: CliInput, props: Props): Promise<CliResult> {
  const request = await prepareTaskPr(input, props)

  if (request instanceof Error) {
    return toFailure(input.options, request)
  }

  const prId = await openPr(request)

  if (prId instanceof Error) {
    return toFailure(input.options, prId)
  }

  const shortId = await getShortId({ cwd: input.cwd, folder: "prs", id: prId })
  const view = toPrCreatedView({ prId, shortId, pr: request })

  return sendAndReport(input, {
    data: { ...view.data, prCreated: true },
    text: view.text,
    warnings: props.warnings,
  })
}
