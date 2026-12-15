import { getIssue } from "@hanko/core/issue/get-issue"
import type { Issue } from "@hanko/core/issue/types"
import { resolveEntityId } from "#/resolve-entity-id"

/** Issue を1件読む。ID は頭の4文字以上でよい。手元に無ければ Error（画面に「見つからない」と出すため） */
export async function readIssueDetail(cwd: string, text: string): Promise<Issue | Error> {
  const issueId = await resolveEntityId({ cwd, folder: "issues", text })

  if (issueId instanceof Error) {
    return issueId
  }

  const issue = await getIssue({ cwd, issueId })

  if (issue === null) {
    return new Error(`Issue が見つからない: ${issueId}`)
  }

  return issue
}
