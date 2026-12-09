/** PR 1件の出来事を積む ref の名前 */
export function prRef(prId: string): string {
  return `refs/hanko/prs/${prId}`
}
