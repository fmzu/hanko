/** `git log -z --format=%H%n%b` の記録1つを、コミットの SHA と本文に分ける */
export function toLogRecord(record: string): { commit: string; body: string } {
  const text = record.trim()
  const newline = text.indexOf("\n")

  if (newline === -1) {
    return { commit: text, body: "" }
  }

  return { commit: text.slice(0, newline), body: text.slice(newline + 1).trim() }
}
