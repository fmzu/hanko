import { gitText } from "#/git/git-text"

type Props = {
  cwd: string
  remote: string
  branch: string
}

/** 置き場のブランチを1本だけ受け取る（`refs/remotes/<remote>/<名前>` を置き場の今の先頭にする。手元のブランチは動かさない） */
export async function fetchBranch(props: Props): Promise<true | Error> {
  const fetched = await gitText({
    cwd: props.cwd,
    args: [
      "fetch",
      "--quiet",
      "--no-tags",
      "--",
      props.remote,
      `+refs/heads/${props.branch}:refs/remotes/${props.remote}/${props.branch}`,
    ],
    input: null,
  })

  return fetched instanceof Error ? fetched : true
}
