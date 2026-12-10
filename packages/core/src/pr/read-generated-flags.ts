import { gitTextWithIndex } from "#/git/git-text-with-index"
import { withTempIndex } from "#/git/with-temp-index"
import { parseGeneratedFlags } from "#/pr/parse-generated-flags"

type Props = {
  cwd: string
  /** `.gitattributes` を読むコミット。入れ先を渡す（PR が自分の変更を隠せないように） */
  ref: string
  paths: ReadonlyArray<string>
}

/**
 * ref の `.gitattributes` で、各パスに linguist-generated が付いているかを読む。
 * 作業中の index とファイルに左右されないように、ref の中身を一時の index に読みこんで聞く
 */
export async function readGeneratedFlags(props: Props): Promise<Record<string, boolean> | Error> {
  return withTempIndex(async (indexFile) => {
    const base = { cwd: props.cwd, indexFile }
    const read = await gitTextWithIndex({ ...base, args: ["read-tree", props.ref], input: null })

    if (read instanceof Error) {
      return read
    }

    const args = ["check-attr", "--cached", "-z", "--stdin", "linguist-generated"]
    const output = await gitTextWithIndex({ ...base, args, input: props.paths.join("\0") })

    if (output instanceof Error) {
      return output
    }

    return parseGeneratedFlags(output)
  })
}
