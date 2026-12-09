import { runGit } from "#/git/run-git"
import { GitError } from "#/git/git-error"

type Props = {
  cwd: string
  ancestor: string
  descendant: string
}

/** ancestor のコミットが descendant からたどれるか（同じコミットなら true） */
export async function isAncestor(props: Props): Promise<boolean | GitError> {
  const args = ["merge-base", "--is-ancestor", props.ancestor, props.descendant]
  const output = await runGit({ cwd: props.cwd, args, input: null })

  if (output.exitCode === 0 || output.exitCode === 1) {
    return output.exitCode === 0
  }

  return new GitError({ args, output })
}
