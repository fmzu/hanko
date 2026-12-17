import { formatMergeCandidate } from "@/format-merge-candidate"
import type { MergeCandidate, Terminal } from "@/types"

/**
 * 入れる PR を順に出し、人が y を打ったときだけ true を返す。y 以外・空・入力の終わりは「やめた」と出して false。
 * 確かめを飛ばす指定は作らない（マージは人が目で見て決めるため）。
 */
export function confirmMerge(
  terminal: Terminal,
  candidates: ReadonlyArray<MergeCandidate>,
): boolean {
  const lines = candidates.map((candidate) => `  ${formatMergeCandidate(candidate)}\n`)

  terminal.write(`次の順にマージする\n${lines.join("")}`)

  const confirmed = terminal.ask("マージする？ (y/N) ")?.trim() === "y"

  if (!confirmed) {
    terminal.write("やめた\n")
  }

  return confirmed
}
