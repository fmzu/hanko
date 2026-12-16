import type { Pr } from "@hanko/core/pr/types"
import { findOpenPr } from "@hanko/core/pr/find-open-pr"
import { listPrs } from "@hanko/core/pr/list-prs"
import { getSyncRemote } from "@hanko/core/sync/get-sync-remote"
import { pullBeforeRead } from "@hanko/core/sync/pull-before-read"

type Props = {
  cwd: string
  branch: string
  targetBranch: string
}

/** task のブランチ → 入れ先で、今開いている PR（無ければ null）を、置き場から記録を受け取ってから探す。置き場の名前と注意も返す */
export async function readTaskPr(
  props: Props,
): Promise<{ remote: string; pr: Pr | null; warnings: ReadonlyArray<string> } | Error> {
  const remote = await getSyncRemote(props.cwd)
  const pullWarning = await pullBeforeRead(props.cwd)
  const listed = await listPrs(props.cwd)

  if (listed instanceof Error) {
    return listed
  }

  const pr = findOpenPr({
    prs: listed.prs,
    sourceBranch: props.branch,
    targetBranch: props.targetBranch,
  })

  return { remote, pr, warnings: pullWarning === null ? [] : [pullWarning] }
}
