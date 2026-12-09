import { readLinkedIssue } from "#/read-linked-issue"

type Props = {
  cwd: string
  issueId: string | null
}

/** 一覧に出す、紐づく Issue の題名。紐づいていない・手元に無い・読めないときは null（一覧は出し続ける） */
export async function readIssueTitle(props: Props): Promise<string | null> {
  const issue = await readLinkedIssue(props)

  if (issue === null) {
    return null
  }

  return issue.title
}
