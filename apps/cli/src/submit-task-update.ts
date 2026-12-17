import type { Pr } from "@hanko/core/pr/types"
import { checkRemote } from "@hanko/core/sync/check-remote"
import { publishBranch } from "@hanko/core/sync/publish-branch"
import { getShortId } from "@/get-short-id"
import { sendAndReport } from "@/send-and-report"
import { toFailure } from "@/output/to-failure"
import type { CliInput, CliResult } from "@/types"

type Props = {
  remote: string
  pr: Pr
  warnings: ReadonlyArray<string>
}

/**
 * 開いている PR があるときの `task submit`。元のブランチを置き場へ送るだけにする
 * （PR は出し直さない。新しい head は serve が見つけて、確認を流し直す）。
 */
export async function submitTaskUpdate(input: CliInput, props: Props): Promise<CliResult> {
  const checked = await checkRemote({ cwd: input.cwd, remote: props.remote })

  if (checked instanceof Error) {
    return toFailure(input.options, checked)
  }

  const head = await publishBranch({
    cwd: input.cwd,
    remote: props.remote,
    branch: props.pr.sourceBranch,
  })

  if (head instanceof Error) {
    return toFailure(input.options, head)
  }

  const shortId = await getShortId({ cwd: input.cwd, folder: "prs", id: props.pr.id })

  return sendAndReport(input, {
    data: {
      id: props.pr.id,
      shortId,
      sourceBranch: props.pr.sourceBranch,
      targetBranch: props.pr.targetBranch,
      issueId: props.pr.issueId,
      prCreated: false,
      headSha: head,
    },
    text: `開いている PR ${shortId} があるので、ブランチ ${props.pr.sourceBranch} を置き場へ送った（PR は出していない）`,
    warnings: props.warnings,
  })
}
