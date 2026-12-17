import { getAuthor } from "#/git/get-author"
import type { RepoLocks } from "#/lock/types"
import { ProcessLockBusyError } from "#/lock/process-lock-busy-error"
import { withProcessLock } from "#/lock/with-process-lock"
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
 * 同じリポジトリのまとめてマージとは同時に走らせない（同じプロセスの中は順番待ち、別のプロセスの CLI のマージとは鍵で分ける）。
 * 見回りは確認を流す間ずっと鍵を持つので、数分かかることがある。鍵が取れなければ待たずに、その回は見回らない。思わぬ例外も Error にして返す（ほかのリポジトリの見回りを止めない）。
 */
export async function serveRepo(props: Props): Promise<ServeReport | Error> {
  const author = await getAuthor(props.repo)

  if (author instanceof Error) {
    return author
  }

  const remote = await getSyncRemote(props.repo)

  const patrol = () =>
    withProcessLock({ cwd: props.repo, purpose: "patrol", wait: false, onWait: () => {} }, () =>
      serveOnce({ cwd: props.repo, remote, author }),
    )
  const report = await withRepoLock(props, patrol).catch(
    (error) => new Error(`見回りの途中で止まった: ${String(error)}`),
  )

  if (report instanceof ProcessLockBusyError) {
    return new Error(`${report.message}なので今回は見回らない`)
  }

  return report
}
