import { type ReactNode, useState } from "react"
import { Button } from "@/components/ui/button"
import { DiffFileCard } from "@/diff/diff-file-card"
import { DiffLineCount } from "@/diff/diff-line-count"
import { parseDiff } from "@/diff/parse-diff"
import { shouldOpenFile } from "@/diff/should-open-file"
import { toFileNote } from "@/diff/to-file-note"

type Props = {
  diff: string
  /** 入れ先の `.gitattributes` で、自動で作られる（true）・そうでない（false）と書かれたファイル */
  generated: Record<string, boolean>
  /** 足した・消した行の数を横に並べる見出し */
  heading: ReactNode
}

/**
 * git diff の出力を、ファイルごとに行番号と色を付けて出す。各ファイルの見出しが変わったファイルの一覧を兼ねる。
 * 多い・大きい・lock ファイルは最初はたたむ。「全部開く・全部たたむ」は、各ファイルを作り直してそろえる
 */
export function DiffView(props: Props) {
  const files = parseDiff(props.diff)
  const additions = files.reduce((sum, file) => sum + file.additions, 0)
  const deletions = files.reduce((sum, file) => sum + file.deletions, 0)
  const allState = useState<{ open: boolean; round: number } | null>(null)
  const all = allState[0]
  const setAll = allState[1]
  const round = all?.round ?? 0

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        {props.heading}
        {files.length === 0 ? null : (
          <span className="text-xs text-muted-foreground">
            {files.length} ファイル・
            <DiffLineCount additions={additions} deletions={deletions} />
          </span>
        )}
        {files.length < 2 ? null : (
          <span className="ml-auto flex gap-1">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setAll({ open: true, round: round + 1 })}
            >
              全部開く
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setAll({ open: false, round: round + 1 })}
            >
              全部たたむ
            </Button>
          </span>
        )}
      </div>
      {files.length === 0 ? <p className="text-muted-foreground">変わったところは無い</p> : null}
      {files.map((file) => (
        <DiffFileCard
          key={`${round}:${file.oldPath}:${file.newPath}`}
          file={file}
          defaultOpen={all?.open ?? shouldOpenFile(file, files.length, props.generated)}
          note={toFileNote(file, props.generated)}
        />
      ))}
    </div>
  )
}
