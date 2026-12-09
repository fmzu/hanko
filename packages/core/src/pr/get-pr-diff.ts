import { gitText } from "#/git/git-text"

type Props = {
  cwd: string
  /** 入れ先（`refs/remotes/<remote>/<名前>` の形） */
  baseRef: string
  headSha: string
}

/** 入れ先と分かれたところから head までの差分（`base...head`）。外の差分ツールや変換は使わない（設定で別のコマンドが動かないように） */
export async function getPrDiff(props: Props): Promise<string | Error> {
  return gitText({
    cwd: props.cwd,
    args: [
      "diff",
      "--no-color",
      "--no-ext-diff",
      "--no-textconv",
      "--no-renames",
      `${props.baseRef}...${props.headSha}`,
      "--",
    ],
    input: null,
  })
}
