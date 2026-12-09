import { pullHanko } from "#/sync/pull-hanko"
import { getSyncRemote } from "#/sync/get-sync-remote"

/**
 * 読む前に置き場から受け取る（別の PC の AI が書いたものも見えるように）。
 * 受け取れなくても手元の記録で続けられるので失敗にはせず、注意の文を返す（問題なければ null）。
 */
export async function pullBeforeRead(cwd: string): Promise<string | null> {
  const remote = await getSyncRemote(cwd)
  const pulled = await pullHanko({ cwd, remote })

  if (pulled instanceof Error) {
    return `置き場から受け取れなかったので、手元の記録で表示する: ${pulled.message}`
  }

  if (pulled.failures.length > 0) {
    return `取り込めなかった記録がある: ${pulled.failures.map((failure) => `${failure.ref} ${failure.error.message}`).join(", ")}`
  }

  return null
}
