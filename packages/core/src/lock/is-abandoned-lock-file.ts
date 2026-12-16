import { stat } from "node:fs/promises"

/** 中身が読めない鍵を、書きかけでなく捨てられたものとみなすまでの時間（ミリ秒） */
const abandonedAfterMs = 10_000

/**
 * 中身が読めない鍵のファイルが、捨てられたものか。作られてから少したっても読めなければ、
 * 書く途中で止まったプロセスの残りとみなす（作った直後の一瞬は中身がまだ無いので、すぐには捨てない）。
 */
export async function isAbandonedLockFile(path: string, now: number): Promise<boolean> {
  const stats = await stat(path).catch(() => null)

  if (stats === null) {
    return false
  }

  return now - stats.mtimeMs > abandonedAfterMs
}
