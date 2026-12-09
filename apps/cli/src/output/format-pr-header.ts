import type { Pr } from "@hanko/core/pr/types"
import { toOneLine } from "@/output/to-one-line"

/** PR の詳細の頭の行（題・ID・ブランチ・Issue・状態・作った人）。それぞれ1行に収める */
export function formatPrHeader(pr: Pr): string {
  const merged = pr.mergedSha === null ? "" : `  ${pr.mergedSha.slice(0, 12)} に入った`

  return [
    pr.title,
    `ID: ${pr.id}`,
    `ブランチ: ${pr.sourceBranch} → ${pr.targetBranch}  head ${pr.headSha.slice(0, 12)}`,
    `Issue: ${pr.issueId ?? "なし"}`,
    `状態: ${pr.state}${merged}`,
    `作成: ${pr.author.name} <${pr.author.email}>  ${pr.createdAt}`,
  ]
    .map(toOneLine)
    .join("\n")
}
