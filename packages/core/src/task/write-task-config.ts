import { gitText } from "#/git/git-text"

type Props = {
  cwd: string
  branch: string
  issueId: string
  target: string
}

/** ブランチに Issue と入れ先を結びつける（手元の git の設定にだけ書く。同期はしない） */
export async function writeTaskConfig(props: Props): Promise<true | Error> {
  const entries = [
    ["hankoIssue", props.issueId],
    ["hankoTarget", props.target],
  ]

  for (const entry of entries) {
    const written = await gitText({
      cwd: props.cwd,
      args: ["config", "--", `branch.${props.branch}.${entry[0]}`, String(entry[1])],
      input: null,
    })

    if (written instanceof Error) {
      return written
    }
  }

  return true
}
