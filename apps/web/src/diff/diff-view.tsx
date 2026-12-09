import { DiffFileCard } from "@/diff/diff-file-card"
import { parseDiff } from "@/diff/parse-diff"

type Props = {
  diff: string
}

/** git diff の出力を、ファイルごとに行番号と色を付けて出す */
export function DiffView(props: Props) {
  const files = parseDiff(props.diff)
  const additions = files.reduce((sum, file) => sum + file.additions, 0)
  const deletions = files.reduce((sum, file) => sum + file.deletions, 0)

  if (files.length === 0) {
    return <p className="text-muted-foreground">変わったところは無い</p>
  }

  return (
    <div className="space-y-3">
      <p className="text-xs text-muted-foreground">
        {files.length} ファイル・<span className="text-green-700">+{additions}</span>{" "}
        <span className="text-red-700">-{deletions}</span>
      </p>
      {files.map((file) => (
        <DiffFileCard key={`${file.oldPath}:${file.newPath}`} file={file} />
      ))}
    </div>
  )
}
