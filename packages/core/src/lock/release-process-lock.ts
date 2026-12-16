import { hostname } from "node:os"
import { rm } from "node:fs/promises"
import { readProcessLockHolder } from "#/lock/read-process-lock-holder"

/**
 * 自分のプロセスが持っている鍵を返す。中身が自分でなければ消さない（古い鍵とみなされて、ほかが取り直したあとかもしれないため）。
 * 消すのに失敗しても（Windows でほかが読んでいる最中など）少し待って数回やり直し、それでもだめなら諦める
 * （残った鍵は、このプロセスが終われば古い鍵として次に取る側が消す）。
 */
export async function releaseProcessLock(path: string, attempt: number): Promise<void> {
  const holder = await readProcessLockHolder(path)

  if (holder === null || holder.pid !== process.pid || holder.hostname !== hostname()) {
    return
  }

  const removed = await rm(path, { force: true }).then(
    () => true,
    () => false,
  )

  if (!removed && attempt < 5) {
    await Bun.sleep(100)
    await releaseProcessLock(path, attempt + 1)
  }
}
