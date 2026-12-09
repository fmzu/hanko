import { checkBranchName } from "#/git/check-branch-name"

type Props = {
  cwd: string
  sourceBranch: string
  targetBranch: string
}

/** PR の元と入れ先のブランチの名前が正しく、同じでないか確かめる */
export async function checkPrBranches(props: Props): Promise<true | Error> {
  for (const branch of [props.sourceBranch, props.targetBranch]) {
    const checked = await checkBranchName({ cwd: props.cwd, branch })

    if (checked instanceof Error) {
      return checked
    }
  }

  if (props.sourceBranch === props.targetBranch) {
    return new Error(`元と入れ先が同じブランチ: ${props.sourceBranch}`)
  }

  return true
}
