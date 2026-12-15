import type { Pr } from "@hanko/core/pr/types"
import { MarkdownText } from "@/markdown/markdown-text"
import { formatTime } from "@/shell/format-time"

type Props = {
  pr: Pr
}

/** レビュー（判定は見るだけで、承認の条件には数えない）とコメントを、書かれた順に並べる */
export function PrTalk(props: Props) {
  const entries = [
    ...props.pr.reviews.map((review) => ({ ...review, label: `レビュー（${review.verdict}）` })),
    ...props.pr.comments.map((comment) => ({ ...comment, label: "コメント" })),
  ].toSorted((a, b) => a.at.localeCompare(b.at))

  return (
    <section className="space-y-3 py-4 text-sm">
      <h3 className="font-semibold">レビューとコメント</h3>
      {entries.length === 0 ? <p className="text-muted-foreground">まだ無い</p> : null}
      {entries.map((entry) => (
        <div key={entry.id} className="space-y-1">
          <p className="text-xs text-muted-foreground">
            {entry.label}・{entry.author.name}・{formatTime(entry.at)}
          </p>
          <MarkdownText text={entry.body} />
        </div>
      ))}
    </section>
  )
}
