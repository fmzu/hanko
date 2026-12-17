/** 同じ PC のプロセスが今も動いているか。シグナルは送らず、あるかどうかだけ確かめる（権限が無くて確かめられないものは動いている扱い） */
export function isProcessAlive(pid: number): boolean {
  try {
    process.kill(pid, 0)
    return true
  } catch (error) {
    return !(error instanceof Error && "code" in error && error.code === "ESRCH")
  }
}
