import { runGit } from "#/git/run-git"

type Props = {
  cwd: string
  remote: string
}

/**
 * 手元が覚えている置き場の既定のブランチ（`refs/remotes/<remote>/HEAD` が指すもの）。覚えていなければ null。
 * `--short` は同じ名前の手元のブランチがあると読みかえるので使わず、前を自分で外す。
 */
export async function readTrackedDefaultBranch(props: Props): Promise<string | null> {
  const output = await runGit({
    cwd: props.cwd,
    args: ["symbolic-ref", "--quiet", `refs/remotes/${props.remote}/HEAD`],
    input: null,
  })
  const prefix = `refs/remotes/${props.remote}/`
  const ref = output.stdout.trim()

  if (output.exitCode !== 0 || !ref.startsWith(prefix)) {
    return null
  }

  return ref.slice(prefix.length)
}
