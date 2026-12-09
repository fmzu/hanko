import type { HankoEvent } from "#/event/types"
import type { Pr } from "#/pr/types"

/** PR を作った出来事から、まだ何も起きていない PR を作る（開いていて、コメントもレビューも無い） */
export function toCreatedPr(prId: string, created: HankoEvent): Pr | null {
  if (created.payload.kind !== "pr.created") {
    return null
  }

  return {
    id: prId,
    title: created.payload.title,
    body: created.payload.body,
    sourceBranch: created.payload.sourceBranch,
    targetBranch: created.payload.targetBranch,
    issueId: created.payload.issueId,
    author: created.author,
    createdAt: created.at,
    updatedAt: created.at,
    createdHeadSha: created.payload.headSha,
    headSha: created.payload.headSha,
    state: "open",
    mergedSha: null,
    comments: [],
    reviews: [],
    skippedCommits: [],
  }
}
