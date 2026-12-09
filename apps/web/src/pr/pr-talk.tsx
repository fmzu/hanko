import type { Pr } from "@hanko/core/pr/types"
import { Card } from "@/components/ui/card"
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
    <Card className="gap-0 p-0">
      <div className="space-y-3 p-4 text-sm">
        <h3 className="font-medium">レビューとコメント</h3>
        {entries.length === 0 ? <p className="text-muted-foreground">まだ無い</p> : null}
        {entries.map((entry) => (
          <div key={entry.id} className="space-y-1">
            <p className="text-xs text-muted-foreground">
              {entry.label}・{entry.author.name}・{formatTime(entry.at)}
            </p>
            <p className="whitespace-pre-wrap">{entry.body}</p>
          </div>
        ))}
      </div>
    </Card>
  )
}
