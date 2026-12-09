import type { ServedPr } from "#/serve/types"

/**
 * 外でのマージを記録した PR の見回りの結果。紐づく Issue を閉じ損ねたときは、その理由を error に入れる
 * （マージ済みにはしたので merged は true のまま。Issue は次の見回りでやり直す）。
 */
export function toOutsideMerged(prId: string, closed: true | Error): ServedPr {
  const error =
    closed instanceof Error
      ? `マージ済みにしたが、紐づく Issue を閉じられない（次の見回りでやり直す）: ${closed.message}`
      : null

  return {
    prId,
    headSha: null,
    headMoved: false,
    result: null,
    ranCheck: false,
    merged: true,
    error,
  }
}
