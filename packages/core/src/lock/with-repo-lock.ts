import type { RepoLocks } from "#/lock/types"

type Props = {
  locks: RepoLocks
  repo: string
}

/**
 * 同じリポジトリの処理を1つずつ順に流す（まとめてマージと見回りが、同じ ref と入れ先を同時に書かないように）。
 * 前の処理が失敗しても、次の処理は流す。serve のプロセスの中だけの順番待ち（リポジトリごとに serve は1つの前提）。
 */
export async function withRepoLock<T>(props: Props, task: () => Promise<T>): Promise<T> {
  const previous = props.locks.get(props.repo) ?? Promise.resolve()
  const run = previous.catch(() => null).then(task)

  props.locks.set(
    props.repo,
    run.catch(() => null),
  )

  return run
}
