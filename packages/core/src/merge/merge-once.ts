import type { Author } from "#/event/types"
import { pushTarget } from "#/merge/push-target"
import { readApprovedHeads } from "#/merge/read-approved-heads"
import { recordOwnMerge } from "#/merge/record-own-merge"
import { testMergeCommit } from "#/merge/test-merge-commit"
import type { MergedPr } from "#/merge/types"
import type { Pr } from "#/pr/types"

type Props = {
  cwd: string
  remote: string
  author: Author
  pr: Pr
}

/** 1回試した結果。moved は、置き場の入れ先が判定のあとで動いていて送れなかった（受け取ってやり直す） */
export type MergeAttempt = { status: "merged"; merged: MergedPr } | { status: "moved" }

/**
 * PR を1回マージしてみる（設計書 6.5 の 1〜4）。承認の条件を確かめ、合わせたコミットに test を流し、
 * 判定に使った入れ先のときだけ送り、記録する。止めるべきなら理由つきの Error。
 */
export async function mergeOnce(props: Props): Promise<MergeAttempt | Error> {
  const heads = await readApprovedHeads(props)

  if (heads instanceof Error) {
    return heads
  }

  const mergeSha = await testMergeCommit({ cwd: props.cwd, pr: props.pr, ...heads })

  if (mergeSha instanceof Error) {
    return mergeSha
  }

  const branch = props.pr.targetBranch
  const pushed = await pushTarget({ ...props, ...heads, branch, commit: mergeSha })

  if (pushed instanceof Error) {
    return pushed
  }

  if (pushed === "moved") {
    return { status: "moved" }
  }

  return { status: "merged", merged: await recordOwnMerge({ ...props, mergeSha }) }
}
