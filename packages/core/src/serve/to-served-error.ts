import type { ServedPr } from "#/serve/types"

/** PR の見回りが途中で失敗したときの報告。headSha は分かっていれば入れる */
export function toServedError(prId: string, headSha: string | null, message: string): ServedPr {
  return {
    prId,
    headSha,
    headMoved: false,
    result: null,
    ranCheck: false,
    merged: false,
    error: message,
  }
}
