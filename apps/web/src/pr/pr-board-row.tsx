import type { PrRow } from "@hanko/api/types"
import { EyeIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { TableCell, TableRow } from "@/components/ui/table"
import { IssueLink } from "@/pr/issue-link"
import { StatusTag } from "@/pr/status-tag"
import { toMarkLabels } from "@/pr/to-mark-labels"
import { toStatusTags } from "@/pr/to-status-tags"
import { toRouteHash } from "@/route/to-route-hash"
import { formatTime } from "@/shell/format-time"

/** 目印の札の色。止めはしないがよく見てほしいので、赤ではなく黄色 */
const markClassName = "border-amber-400 bg-amber-50 text-amber-900"

type Props = {
  repo: string
  pr: PrRow
  /** マージするものに選んでいるか */
  checked: boolean
  /** まとめてマージの最中は、選んだものを変えられない */
  locked: boolean
  onToggle: () => void
}

/**
 * マージ待ちの一覧の1行。マージできる PR だけチェックを付けられる。
 * 目印（確認をすり抜けられる所を PR が触った）は、よく見てほしいので題名の横に出す
 */
export function PrBoardRow(props: Props) {
  const marks = props.pr.check === null ? [] : toMarkLabels(props.pr.check.marks)

  return (
    <TableRow>
      <TableCell>
        <Checkbox
          checked={props.checked}
          disabled={props.locked || (!props.pr.approvable && !props.checked)}
          onCheckedChange={props.onToggle}
          aria-label={`${props.pr.title} を選ぶ`}
        />
      </TableCell>
      <TableCell>
        <div className="flex flex-wrap items-center gap-1">
          <a
            className="font-medium hover:underline"
            href={toRouteHash({ repo: props.repo, view: "pr", id: props.pr.id })}
          >
            {props.pr.title}
          </a>
          {marks.map((mark) => (
            <Badge key={mark} variant="outline" className={markClassName}>
              <EyeIcon aria-hidden="true" />
              {mark}
            </Badge>
          ))}
        </div>
        <div className="text-xs text-muted-foreground">
          {props.pr.sourceBranch} → {props.pr.targetBranch}
          {props.pr.state === "open" ? "" : `（${props.pr.state}）`}
        </div>
        <IssueLink repo={props.repo} issueId={props.pr.issueId} title={props.pr.issueTitle} />
      </TableCell>
      <TableCell>
        <div className="flex flex-col gap-1">
          {toStatusTags(props.pr).map((tag) => (
            <StatusTag key={tag.kind} tag={tag} />
          ))}
        </div>
      </TableCell>
      <TableCell className="text-xs text-muted-foreground">
        {formatTime(props.pr.updatedAt)}
      </TableCell>
    </TableRow>
  )
}
