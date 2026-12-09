import { runGit } from "#/git/run-git"
import { isBranchName } from "#/git/is-branch-name"

type Props = {
  cwd: string
  branch: string
}

/**
 * ブランチの名前として正しい形か確かめる。isBranchName の決まりに加え、git の決まりでも確かめる
 * （`check-ref-format --branch` は `@{-1}` を別のブランチに読みかえるので使わず、`refs/heads/<名前>` として確かめる）。
 */
export async function checkBranchName(props: Props): Promise<true | Error> {
  const output = await runGit({
    cwd: props.cwd,
    args: ["check-ref-format", `refs/heads/${props.branch}`],
    input: null,
  })

  if (!isBranchName(props.branch) || output.exitCode !== 0) {
    return new Error(`ブランチの名前が正しくない: ${props.branch}`)
  }

  return true
}
