import { getAuthor } from "@hanko/core/git/get-author"
import { getIssue } from "@hanko/core/issue/get-issue"
import type { PrRequest } from "@hanko/core/pr/types"
import { readBody } from "@/read-body"
import type { CliInput } from "@/types"

type Props = {
  remote: string
  branch: string
  issueId: string
  targetBranch: string
}

/**
 * `task submit` で PR を出すのに要るものを集める。題は `--title`、無ければ結びついた Issue の題。
 * 入れ先と Issue は、ブランチに結びつけてあるものを使う。
 */
export async function prepareTaskPr(input: CliInput, props: Props): Promise<PrRequest | Error> {
  const author = await getAuthor(input.cwd)

  if (author instanceof Error) {
    return author
  }

  const body = await readBody(input)

  if (body instanceof Error) {
    return body
  }

  const issue = await getIssue({ cwd: input.cwd, issueId: props.issueId })

  if (issue instanceof Error) {
    return issue
  }

  if (issue === null) {
    return new Error(`結びついた Issue が手元に無い: ${props.issueId}`)
  }

  return {
    cwd: input.cwd,
    remote: props.remote,
    author,
    title: input.options.title ?? issue.title,
    body,
    sourceBranch: props.branch,
    targetBranch: props.targetBranch,
    issueId: props.issueId,
  }
}
