import { toShortIds } from "@hanko/core/id/to-short-ids"
import type { Issue, IssueListing } from "@hanko/core/issue/types"

/**
 * 一覧に出す Issue（all でなければ開いているものだけ）に短い ID を付け、読めない Issue は注意の文にする。
 * 短い ID は、出さない Issue・読めない Issue も含めて区別できる長さにする（show などで当てる側と揃えるため）。
 */
export function toShownIssues(
  listed: IssueListing,
  all: boolean,
): { issues: ReadonlyArray<Issue & { shortId: string }>; failures: ReadonlyArray<string> } {
  const ids = [
    ...listed.issues.map((issue) => issue.id),
    ...listed.failures.map((failure) => failure.issueId),
  ]
  const shortIds = toShortIds(ids)
  const issues = listed.issues
    .filter((issue) => all || !issue.isClosed)
    .map((issue) => ({ ...issue, shortId: shortIds.get(issue.id) ?? issue.id }))
  const failures = listed.failures.map(
    (failure) => `読めない Issue ${failure.issueId}: ${failure.error.message}`,
  )

  return { issues, failures }
}
