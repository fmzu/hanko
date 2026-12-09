/** 受け取った hanko の記録を入れる ref の名前の頭。手元の `refs/hanko/...` とは分けて持つ */
export function trackingPrefix(remote: string): string {
  return `refs/hanko-remotes/${remote}/`
}
