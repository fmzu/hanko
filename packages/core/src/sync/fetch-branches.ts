import { gitText } from "#/git/git-text"
import { checkRemote } from "#/sync/check-remote"

type Props = {
  cwd: string
  remote: string
}

/**
 * 置き場のブランチを全部受け取る（`refs/remotes/<remote>/*`。置き場で消えたブランチは手元の受け取り先からも消す）。
 * serve が PR の元のブランチの今の先頭と、入れ先の今の先頭を知るため。手元のブランチは動かさない。
 */
export async function fetchBranches(props: Props): Promise<true | Error> {
  const checked = await checkRemote(props)

  if (checked instanceof Error) {
    return checked
  }

  const fetched = await gitText({
    cwd: props.cwd,
    args: [
      "fetch",
      "--quiet",
      "--prune",
      "--no-tags",
      "--",
      props.remote,
      `+refs/heads/*:refs/remotes/${props.remote}/*`,
    ],
    input: null,
  })

  return fetched instanceof Error ? fetched : true
}
