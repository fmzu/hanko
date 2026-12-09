import type { ReviewVerdict } from "@hanko/core/event/types"

const verdicts: ReadonlyArray<ReviewVerdict> = ["approve", "request_changes", "comment"]

/** `--verdict` の値を、レビューの判定として読む。無い・知らない値なら Error */
export function parseVerdict(text: string | null): ReviewVerdict | Error {
  const verdict = verdicts.find((candidate) => candidate === text)

  if (verdict === undefined) {
    return new Error(`--verdict は ${verdicts.join(" / ")} のどれかを指定してください`)
  }

  return verdict
}
