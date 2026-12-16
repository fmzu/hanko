/** 鍵のファイルの中身をそのまま読む。ファイルが無い・読めないときは null */
export async function readLockText(path: string): Promise<string | null> {
  return Bun.file(path)
    .text()
    .catch(() => null)
}
