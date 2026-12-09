import type { MergeProblem } from "#/merge/types"

/** 置き場の head が、記録した PR の head と違えば（push された直後で、見回りがまだ記録していない）、待ちの理由を返す */
export function toUnrecordedHeadProblems(
  remoteHeadSha: string,
  recordedHeadSha: string,
): ReadonlyArray<MergeProblem> {
  if (remoteHeadSha === recordedHeadSha) {
    return []
  }

  return [{ kind: "waiting", message: "head の動きをまだ記録していない（見回りを待つ）" }]
}
