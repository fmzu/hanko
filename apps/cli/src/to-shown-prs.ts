import { toShortIds } from "@hanko/core/id/to-short-ids"
import type { Pr, PrListing } from "@hanko/core/pr/types"

/**
 * 一覧に出す PR（all でなければ開いているものだけ）に短い ID を付け、読めない PR は注意の文にする。
 * 短い ID は、出さない PR・読めない PR も含めて区別できる長さにする（show などで当てる側と揃えるため）。
 */
export function toShownPrs(
  listed: PrListing,
  all: boolean,
): { prs: ReadonlyArray<Pr & { shortId: string }>; failures: ReadonlyArray<string> } {
  const ids = [...listed.prs.map((pr) => pr.id), ...listed.failures.map((failure) => failure.prId)]
  const shortIds = toShortIds(ids)
  const prs = listed.prs
    .filter((pr) => all || pr.state === "open")
    .map((pr) => ({ ...pr, shortId: shortIds.get(pr.id) ?? pr.id }))
  const failures = listed.failures.map(
    (failure) => `読めない PR ${failure.prId}: ${failure.error.message}`,
  )

  return { prs, failures }
}
