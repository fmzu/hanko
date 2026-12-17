import type { Author } from "#/event/types"
import { listPrs } from "#/pr/list-prs"
import { fetchBranches } from "#/sync/fetch-branches"
import { pullBeforeRead } from "#/sync/pull-before-read"
import { sendAfterWrite } from "#/sync/send-after-write"
import { closeMergedIssues } from "#/issue/close-merged-issues"
import { cleanupTaskWorktrees } from "#/task/cleanup-task-worktrees"
import { serveOpenPrs } from "#/serve/serve-open-prs"
import type { ServeReport } from "#/serve/types"

type Props = {
  cwd: string
  remote: string
  author: Author
}

/**
 * serve の見回りを1回する。置き場からブランチと記録を受け取り、開いている PR を1件ずつ見回り（確認は1つずつ流す）、
 * マージ済みの PR に紐づく Issue が開いたままなら閉じ、書いた記録と、まだ送れていない記録を送る。
 * 最後に、マージ済みになった task の worktree を片付ける（消せなかったものは注意に出す）。
 * 受け取り・送り・Issue を閉じるのの失敗は注意にして続ける。
 */
export async function serveOnce(props: Props): Promise<ServeReport | Error> {
  const fetched = await fetchBranches(props)
  const pullWarning = await pullBeforeRead(props.cwd)
  const listed = await listPrs(props.cwd)

  if (listed instanceof Error) {
    return listed
  }

  const issueWarnings = await closeMergedIssues({ ...props, prs: listed.prs })
  const prs = await serveOpenPrs({ ...props, prs: listed.prs })
  const sendWarning = await sendAfterWrite(props.cwd)
  const taskWarnings = await cleanupTaskWorktrees(props)
  const warnings = [
    fetched instanceof Error ? `ブランチを受け取れない: ${fetched.message}` : null,
    pullWarning,
    sendWarning === null ? null : `記録を送れない: ${sendWarning}`,
    ...issueWarnings,
    ...taskWarnings,
  ]

  return { warnings: warnings.filter((warning) => warning !== null), prs }
}
