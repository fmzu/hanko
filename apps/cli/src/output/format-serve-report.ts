import type { ServeReport } from "@hanko/core/serve/types"
import { toOneLine } from "@/output/to-one-line"
import { toSafeText } from "@/output/to-safe-text"

/**
 * 見回り1回分を、ログの行にする。何も起きなかった PR は出さない（30秒ごとに同じ行が並ばないように）。
 * 理由の文には置き場や git から来た文字が入るので、無害化して1行にする。
 */
export function formatServeReport(report: ServeReport): ReadonlyArray<string> {
  const events = report.prs.filter(
    (pr) => pr.ranCheck || pr.headMoved || pr.merged || pr.error !== null,
  )
  const lines = events.map((pr) => {
    const parts = [
      `PR ${pr.prId.slice(0, 7)}`,
      pr.headSha === null ? null : `head ${pr.headSha.slice(0, 7)}`,
      pr.headMoved ? "head が動いた" : null,
      pr.merged ? "外でマージされていた（マージ済みにした）" : null,
      pr.ranCheck && pr.result !== null ? `確認: ${pr.result.status}` : null,
      pr.error === null ? null : `エラー: ${pr.error}`,
    ]

    return parts.filter((part) => part !== null).join("  ")
  })

  return [...report.warnings.map((warning) => `注意: ${warning}`), ...lines].map((line) =>
    toOneLine(toSafeText(line)),
  )
}
