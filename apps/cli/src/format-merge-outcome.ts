import type { MergeOutcome } from "@hanko/core/merge/types"
import { toOneLine } from "@/output/to-one-line"
import { toSafeText } from "@/output/to-safe-text"

/** 1件のマージの結果を端末に出す文にする（改行で終わる）。入った・止めた・前で止まったので試さなかった、と、記録で困ったときの注意 */
export function formatMergeOutcome(outcome: MergeOutcome, shortId: string): string {
  const reason = toOneLine(toSafeText(outcome.reason ?? "理由は分からない"))
  const lines = [
    outcome.status === "merged"
      ? `${shortId}  マージした（${outcome.mergeSha?.slice(0, 7) ?? ""}）`
      : null,
    outcome.status === "stopped" ? `${shortId}  止めた: ${reason}` : null,
    outcome.status === "skipped" ? `${shortId}  試さなかった（前の PR で止まったため）` : null,
    outcome.warning === null ? null : `注意: ${shortId}  ${toOneLine(toSafeText(outcome.warning))}`,
  ]

  return lines
    .filter((line) => line !== null)
    .map((line) => `${line}\n`)
    .join("")
}
