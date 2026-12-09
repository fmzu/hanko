import { gitText } from "#/git/git-text"
import type { GitError } from "#/git/git-error"
import { parseEventLog } from "#/store/parse-event-log"
import type { EventLog } from "#/store/types"

type Props = {
  cwd: string
  commit: string | null
}

/**
 * コミットからたどれる出来事を全部読み、決まった順に並べて返す。commit が null なら空。
 * 同期でつないだ枝の出来事も含める（つなぐためのマージのコミットには出来事が無いので飛ばす）。
 * リポジトリの設定によらず UTF-8 で読む。記録の区切りは NUL にする。NUL はコミットのメッセージに入れられないので、本文で区切りを偽装できない。
 */
export async function getEventsAt(props: Props): Promise<EventLog | GitError> {
  if (props.commit === null) {
    return { events: [], invalidCommits: [] }
  }

  const log = await gitText({
    cwd: props.cwd,
    args: ["log", "-z", "--no-merges", "--encoding=UTF-8", "--format=%H%n%b", props.commit],
    input: null,
  })

  if (typeof log !== "string") {
    return log
  }

  return parseEventLog(log)
}
