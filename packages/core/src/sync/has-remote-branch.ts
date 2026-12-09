import { gitText } from "#/git/git-text"

type Props = {
  cwd: string
  remote: string
  branch: string
}

/**
 * 置き場にそのブランチがあるか、置き場に聞いて確かめる。置き場に届かなければ Error。
 * ls-remote の絞り込みは名前の後ろの一致なので（`x/refs/heads/main` も当たる）、名前が全部一致する行を探す。
 */
export async function hasRemoteBranch(props: Props): Promise<boolean | Error> {
  const output = await gitText({
    cwd: props.cwd,
    args: ["ls-remote", "--heads", "--", props.remote, `refs/heads/${props.branch}`],
    input: null,
  })

  if (output instanceof Error) {
    return output
  }

  return output.split("\n").some((line) => line.endsWith(`\trefs/heads/${props.branch}`))
}
