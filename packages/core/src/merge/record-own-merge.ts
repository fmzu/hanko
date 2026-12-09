import type { Author } from "#/event/types"
import { closeLinkedIssue } from "#/issue/close-linked-issue"
import type { MergedPr } from "#/merge/types"
import { recordMerge } from "#/pr/record-merge"
import type { Pr } from "#/pr/types"

type Props = {
  cwd: string
  author: Author
  pr: Pr
  mergeSha: string
}

/**
 * hanko が入れた PR をマージ済みにして、紐づく Issue を閉じる。入れ先にはもう入っているので、失敗してもマージのコミットは返し、
 * 何に失敗したかを warning に入れる（画面に出す。Issue は serve の見回りが閉じ直す。マージの記録は、元のブランチが
 * 動いていなければ見回りが外でのマージとして拾い直すが、動いていると拾えないので人が見る必要がある）。
 */
export async function recordOwnMerge(props: Props): Promise<MergedPr> {
  const base = { cwd: props.cwd, author: props.author }
  const recorded = await recordMerge({
    ...base,
    prId: props.pr.id,
    targetSha: props.mergeSha,
    outside: false,
  })

  if (recorded instanceof Error) {
    return {
      mergeSha: props.mergeSha,
      warning: `入れたが、マージ済みと記録できない: ${recorded.message}`,
    }
  }

  const closed = await closeLinkedIssue({ ...base, issueId: props.pr.issueId })
  const warning =
    closed instanceof Error ? `入れたが、紐づく Issue を閉じられない: ${closed.message}` : null

  return { mergeSha: props.mergeSha, warning }
}
