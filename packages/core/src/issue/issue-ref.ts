/** Issue 1件の出来事を積む ref の名前 */
export function issueRef(issueId: string): string {
  return `refs/hanko/issues/${issueId}`
}
