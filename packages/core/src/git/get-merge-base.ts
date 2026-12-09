import { gitText } from "#/git/git-text"

type Props = {
  cwd: string
  left: string
  right: string
}

/** 2つのコミットが分かれたところ（共通の祖先）のコミット。無ければ Error */
export async function getMergeBase(props: Props): Promise<string | Error> {
  return gitText({ cwd: props.cwd, args: ["merge-base", props.left, props.right], input: null })
}
