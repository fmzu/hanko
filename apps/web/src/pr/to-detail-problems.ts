import type { MergeProblem } from "@hanko/core/merge/types"

/** 題名の下に文で出す、マージできない理由。札だけでは分からないもの（衝突したファイル・確かめられない理由）に絞る */
export function toDetailProblems(
  problems: ReadonlyArray<MergeProblem>,
): ReadonlyArray<MergeProblem> {
  return problems.filter((problem) => problem.kind === "conflict" || problem.kind === "unknown")
}
