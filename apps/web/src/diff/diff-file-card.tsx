import { useState } from "react"
import { DiffFileHeader } from "@/diff/diff-file-header"
import { DiffHunkRows } from "@/diff/diff-hunk-rows"
import type { DiffFile } from "@/diff/types"

type Props = {
  file: DiffFile
  /** 最初に中身を開いておくか */
  defaultOpen: boolean
}

/** 1ファイルの差分。見出しを押すとたたむ */
export function DiffFileCard(props: Props) {
  const openState = useState(props.defaultOpen)
  const open = openState[0]
  const setOpen = openState[1]

  return (
    <section className="overflow-hidden rounded-md border">
      <DiffFileHeader file={props.file} open={open} onToggle={() => setOpen(!open)} />
      {open && props.file.binary ? (
        <p className="px-3 py-2 text-xs text-muted-foreground">
          バイナリのファイルなので中身は出さない
        </p>
      ) : null}
      {open && props.file.hunks.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse font-mono text-xs leading-5">
            {props.file.hunks.map((hunk, index) => (
              <DiffHunkRows key={`${index}-${hunk.header}`} hunk={hunk} />
            ))}
          </table>
        </div>
      ) : null}
    </section>
  )
}
