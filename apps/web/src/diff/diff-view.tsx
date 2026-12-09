import type { ReactNode } from "react"
import { DiffFileCard } from "@/diff/diff-file-card"
import { DiffLineCount } from "@/diff/diff-line-count"
import { parseDiff } from "@/diff/parse-diff"

type Props = {
  diff: string
  /** 足した・消した行の数を横に並べる見出し */
  heading: ReactNode
}

/** これより多いファイルが変わったら、最初はたたんでおく（開いたまま並ぶと見通せないため） */
const openFileLimit = 10

/** git diff の出力を、ファイルごとに行番号と色を付けて出す。各ファイルの見出しが変わったファイルの一覧を兼ねる */
export function DiffView(props: Props) {
  const files = parseDiff(props.diff)
  const additions = files.reduce((sum, file) => sum + file.additions, 0)
  const deletions = files.reduce((sum, file) => sum + file.deletions, 0)

  return (
    <div className="space-y-3">
      <div className="flex items-baseline gap-3">
        {props.heading}
        {files.length === 0 ? null : (
          <span className="text-xs text-muted-foreground">
            {files.length} ファイル・
            <DiffLineCount additions={additions} deletions={deletions} />
          </span>
        )}
      </div>
      {files.length === 0 ? <p className="text-muted-foreground">変わったところは無い</p> : null}
      {files.map((file) => (
        <DiffFileCard
          key={`${file.oldPath}:${file.newPath}`}
          file={file}
          defaultOpen={files.length <= openFileLimit}
        />
      ))}
    </div>
  )
}
