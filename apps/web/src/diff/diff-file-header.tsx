import { DiffLineCount } from "@/diff/diff-line-count"
import { toFileTitle } from "@/diff/to-file-title"
import type { DiffFile } from "@/diff/types"

type Props = {
  file: DiffFile
  open: boolean
  onToggle: () => void
  /** たたんだ理由など、見出しに添える言葉 */
  note: string | null
}

/** 1ファイルの見出し。パス・足した・消した行の数・モードの変更を出し、押すとたたむ・開く */
export function DiffFileHeader(props: Props) {
  return (
    <button
      type="button"
      className="flex w-full items-center gap-3 border-b bg-muted/60 px-3 py-2 text-left font-mono text-xs"
      onClick={props.onToggle}
      aria-expanded={props.open}
    >
      <span className="text-muted-foreground">{props.open ? "▾" : "▸"}</span>
      <span className="font-semibold">{toFileTitle(props.file)}</span>
      <DiffLineCount additions={props.file.additions} deletions={props.file.deletions} />
      {props.note === null ? null : (
        <span className="font-sans text-muted-foreground">{props.note}</span>
      )}
      {props.file.modeChange === null ? null : (
        <span className="text-muted-foreground">
          モード {props.file.modeChange.old} → {props.file.modeChange.new}
        </span>
      )}
    </button>
  )
}
