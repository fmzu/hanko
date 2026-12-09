import type { PrRow } from "@hanko/api/types"
import type { MergeProblemKind } from "@hanko/core/merge/types"

/** 一覧の「状態」の札の種類。まだマージできない理由の種類に、マージできる・マージ済みを足したもの */
export type StatusKind = MergeProblemKind | "mergeable" | "merged"

/** 「状態」の札1つ。detail はマウスを乗せたときに出す詳しい文 */
export type StatusTag = {
  kind: StatusKind
  label: string
  detail: string
}

const labels: Record<MergeProblemKind, string> = {
  waiting: "確認待ち",
  failed: "確認失敗",
  conflict: "衝突",
  contained: "変更なし",
  closed: "閉じた",
  unknown: "確認不可",
}

/** PR の状態を短い札にする。まだマージできない理由は種類ごとに1枚にまとめ、詳しい文は detail に入れる */
export function toStatusTags(pr: PrRow): ReadonlyArray<StatusTag> {
  if (pr.state === "merged") {
    return [{ kind: "merged", label: "マージ済", detail: "" }]
  }

  if (pr.state === "closed") {
    return [{ kind: "closed", label: labels.closed, detail: "" }]
  }

  if (pr.problems.length === 0) {
    return [{ kind: "mergeable", label: "マージ可", detail: "" }]
  }

  const kinds = [...new Set(pr.problems.map((problem) => problem.kind))]

  return kinds.map((kind) => ({
    kind,
    label: labels[kind],
    detail: pr.problems
      .filter((problem) => problem.kind === kind)
      .map((problem) => problem.message)
      .join("\n"),
  }))
}
