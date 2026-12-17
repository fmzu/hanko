import { runGit } from "#/git/run-git"

type Props = {
  cwd: string
  branch: string
  name: "hankoIssue" | "hankoTarget"
}

/** ブランチに結びつけた git の設定（`branch.<ブランチ>.<名前>`）を読む。無ければ null */
export async function readBranchConfig(props: Props): Promise<string | null> {
  const output = await runGit({
    cwd: props.cwd,
    args: ["config", "--get", `branch.${props.branch}.${props.name}`],
    input: null,
  })
  const value = output.stdout.trim()

  return output.exitCode === 0 && value !== "" ? value : null
}
