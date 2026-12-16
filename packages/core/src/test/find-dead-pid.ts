/** テスト用に、もう終わったプロセスの pid を返す（古い鍵の持ち主に使う） */
export async function findDeadPid(): Promise<number> {
  const child = Bun.spawn([process.execPath, "-e", "0"])

  await child.exited

  return child.pid
}
