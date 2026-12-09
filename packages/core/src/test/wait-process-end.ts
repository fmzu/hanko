import { isProcessRunning } from "#/test/is-process-running"

/** テスト用。プロセスが終わるのを最大 timeoutMs まで待つ（シグナルは送ってすぐには届かないため）。終わったら true */
export async function waitProcessEnd(pid: number, timeoutMs: number): Promise<boolean> {
  const deadline = performance.now() + timeoutMs

  while (performance.now() < deadline) {
    if (!(await isProcessRunning(pid))) {
      return true
    }

    await Bun.sleep(20)
  }

  return !(await isProcessRunning(pid))
}
