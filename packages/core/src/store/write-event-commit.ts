import { gitText } from "#/git/git-text"
import type { GitError } from "#/git/git-error"
import type { HankoEvent } from "#/event/types"
import { toEventMessage } from "#/store/to-event-message"

type Props = {
  cwd: string
  parent: string | null
  event: HankoEvent
}

/**
 * 出来事を1つ入れたコミットを作り、そのコミットを返す（ref はまだ動かさない）。
 * 出来事はメッセージに入れ、ファイルの木は空にする。作業フォルダも index も使わない。
 * メッセージは UTF-8 と決める（リポジトリの設定で別の文字コードの印が付くと、他の clone で化けるため）。
 */
export async function writeEventCommit(props: Props): Promise<string | GitError> {
  const tree = await gitText({ cwd: props.cwd, args: ["mktree"], input: "" })

  if (typeof tree !== "string") {
    return tree
  }

  const parentArgs = props.parent === null ? [] : ["-p", props.parent]

  return gitText({
    cwd: props.cwd,
    args: ["-c", "i18n.commitEncoding=UTF-8", "commit-tree", tree, ...parentArgs],
    input: toEventMessage(props.event),
  })
}
