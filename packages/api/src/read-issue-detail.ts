import { getIssue } from "@hanko/core/issue/get-issue"
import type { Issue } from "@hanko/core/issue/types"

/** Issue を1件読む。手元に無ければ Error（画面に「見つからない」と出すため） */
export async function readIssueDetail(cwd: string, issueId: string): Promise<Issue | Error> {
  const issue = await getIssue({ cwd, issueId })

  if (issue === null) {
    return new Error(`Issue が見つからない: ${issueId}`)
  }

  return issue
}
