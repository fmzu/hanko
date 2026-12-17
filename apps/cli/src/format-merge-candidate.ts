import { toOneLine } from "@/output/to-one-line"
import { toSafeText } from "@/output/to-safe-text"
import type { MergeCandidate } from "@/types"

/** 候補の1行。短い ID・題・元 → 入れ先・確認の結果（問題が無いこと、あればその理由） */
export function formatMergeCandidate(candidate: MergeCandidate): string {
  const pr = candidate.pr
  const branches = toOneLine(toSafeText(`${pr.sourceBranch} → ${pr.targetBranch}`))
  const title = toOneLine(toSafeText(pr.title))
  const problems = candidate.problems.map((problem) => toOneLine(toSafeText(problem.message)))
  const checks =
    problems.length === 0 ? "確認: 問題なし" : `確認: マージできない（${problems.join(" / ")}）`

  return `${candidate.shortId}  ${title}  ${branches}  ${checks}`
}
