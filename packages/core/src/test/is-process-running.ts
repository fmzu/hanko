/** テスト用。プロセスがまだ動いているか（Linux の /proc で見る。終わって回収待ちのものは動いていない扱い） */
export async function isProcessRunning(pid: number): Promise<boolean> {
  const stat = await Bun.file(`/proc/${pid}/stat`)
    .text()
    .catch(() => null)

  if (stat === null) {
    return false
  }

  return !/^\d+ \(.*\) [ZX] /.test(stat)
}
