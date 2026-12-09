import { getIssue } from "#/issue/get-issue"

/** PR に紐づける Issue が手元にあるか確かめる。紐づけないなら（null）そのまま通す */
export async function checkLinkedIssue(cwd: string, issueId: string | null): Promise<true | Error> {
  if (issueId === null) {
    return true
  }

  const issue =
    (await getIssue({ cwd, issueId })) ?? new Error(`紐づける Issue が見つからない: ${issueId}`)

  return issue instanceof Error ? issue : true
}
