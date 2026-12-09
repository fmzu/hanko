import type { HankoEvent } from "#/event/types"
import type { Pr } from "#/pr/types"

/**
 * 閉じる・マージの出来事を当てる。マージは事実なので、閉じたあとでも（別の PC で同時に書かれても）マージ済みにする。
 * 閉じるのは開いているときだけ（マージ済みを閉じたことにしない）。それ以外の出来事は何も変えない。
 */
export function withPrStateEvent(pr: Pr, event: HankoEvent): Pr {
  const payload = event.payload

  if (payload.kind === "pr.merged") {
    return { ...pr, state: "merged", mergedSha: payload.targetSha, updatedAt: event.at }
  }

  if (payload.kind === "pr.closed" && pr.state === "open") {
    return { ...pr, state: "closed", updatedAt: event.at }
  }

  return pr
}
