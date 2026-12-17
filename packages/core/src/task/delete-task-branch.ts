import { gitText } from "#/git/git-text"
import { isBranchName } from "#/git/is-branch-name"

type Props = {
  cwd: string
  branch: string
}

/** 手元のブランチを消し、結びつけた設定（hankoIssue・hankoTarget など）も消す。ブランチが消せなければ Error */
export async function deleteTaskBranch(props: Props): Promise<true | Error> {
  if (!isBranchName(props.branch)) {
    return new Error(`ブランチの名前が正しくない: ${props.branch}`)
  }

  const deleted = await gitText({
    cwd: props.cwd,
    args: ["branch", "-D", "--", props.branch],
    input: null,
  })

  if (deleted instanceof Error) {
    return deleted
  }

  await gitText({
    cwd: props.cwd,
    args: ["config", "--remove-section", `branch.${props.branch}`],
    input: null,
  })

  return true
}
