import { open, rm } from "node:fs/promises"
import { isAbandonedLockFile } from "#/lock/is-abandoned-lock-file"
import { readLockText } from "#/lock/read-lock-text"

type Props = {
  path: string
  /** 古いと判断したときに読んだ鍵の中身 */
  staleText: string | null
}

/**
 * 古い鍵を消す。回収は別の小さな鍵（`<鍵>.reclaim`）を取ってから1つずつ行い、その中で読み直して、
 * 中身が古いと判断したときのままのときだけ消す（同時に回収しようとしたほかのプロセスが取った新しい鍵を消さないため）。
 * 回収の鍵を取れたら true（呼ぶ側が取り直す）。取れなければ何もせず false。回収の途中で止まって残った回収の鍵は、時間がたてば消す。
 */
export async function reclaimStaleLock(props: Props): Promise<boolean> {
  const reclaimPath = `${props.path}.reclaim`
  const handle = await open(reclaimPath, "wx").catch(() => null)

  if (handle === null) {
    if (await isAbandonedLockFile(reclaimPath, Date.now())) {
      await rm(reclaimPath, { force: true }).catch(() => null)
    }

    return false
  }

  await handle.close().catch(() => null)

  if ((await readLockText(props.path)) === props.staleText) {
    await rm(props.path, { force: true }).catch(() => null)
  }

  await rm(reclaimPath, { force: true }).catch(() => null)

  return true
}
