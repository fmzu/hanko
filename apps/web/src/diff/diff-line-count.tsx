import { cn } from "@/lib/utils"

type Props = {
  additions: number
  deletions: number
}

/** 足した・消した行の数。0 は色を付けず灰色にする（変わっていないものを目立たせないため） */
export function DiffLineCount(props: Props) {
  return (
    <span className="inline-flex gap-1">
      <span className={cn(props.additions === 0 ? "text-muted-foreground" : "text-green-700")}>
        +{props.additions}
      </span>
      <span className={cn(props.deletions === 0 ? "text-muted-foreground" : "text-red-700")}>
        -{props.deletions}
      </span>
    </span>
  )
}
