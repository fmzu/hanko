import { hostname } from "node:os"
import { isProcessAlive } from "#/lock/is-process-alive"
import type { ProcessLockHolder } from "#/lock/types"

/**
 * 持ち主が死んだまま残った古い鍵か。同じ PC の鍵で、そのプロセスがもう居ないときだけ古いとみなす
 * （別の PC の鍵は、動いているか分からないので消さない）。
 */
export function isStaleProcessLock(holder: ProcessLockHolder): boolean {
  return holder.hostname === hostname() && !isProcessAlive(holder.pid)
}
