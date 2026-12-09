import type { Author } from "@hanko/core/event/types"
import { indentText } from "@/output/indent-text"
import { toOneLine } from "@/output/to-one-line"

type Entry = {
  author: Author
  at: string
  heading: string
  body: string
}

/** コメントやレビューの並びを、見出しの行と字下げした本文にする（本文や名前の中に見出しを偽装できないように） */
export function formatEntries(label: string, entries: ReadonlyArray<Entry>): string {
  const blocks = entries.map((entry) => {
    const heading = toOneLine(
      [`--- ${entry.author.name} <${entry.author.email}>`, entry.at, entry.heading]
        .filter((part) => part !== "")
        .join("  "),
    )
    const body = indentText(entry.body === "" ? "（本文なし）" : entry.body)

    return `${heading}\n${body}`
  })

  return [`--- ${label} ${entries.length} 件`, ...blocks].join("\n\n")
}
