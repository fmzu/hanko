import { getAuthor } from "#/git/get-author"
import type { RepoLocks } from "#/lock/types"
import { withRepoLock } from "#/lock/with-repo-lock"
import { serveOnce } from "#/serve/serve-once"
import type { ServeReport } from "#/serve/types"
import { getSyncRemote } from "#/sync/get-sync-remote"

type Props = {
  locks: RepoLocks
  repo: string
}

/**
 * 登録した1つのリポジトリを見回る（書いた人と置き場は、そのリポジトリの設定から読む）。
 * 同じリポジトリのまとめてマージとは同時に走らせない。思わぬ例外も Error にして返す（ほかのリポジトリの見回りを止めない）。
 */
export async function serveRepo(props: Props): Promise<ServeReport | Error> {
  const author = await getAuthor(props.repo)

  if (author instanceof Error) {
    return author
  }

  const remote = await getSyncRemote(props.repo)

  return withRepoLock(props, () => serveOnce({ cwd: props.repo, remote, author })).catch(
    (error) => new Error(`見回りの途中で止まった: ${String(error)}`),
  )
}
