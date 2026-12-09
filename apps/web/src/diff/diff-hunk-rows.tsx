import { DiffLineRow } from "@/diff/diff-line-row"
import type { DiffHunk } from "@/diff/types"

type Props = {
  hunk: DiffHunk
}

/** ひとまとまりの行。最初に `@@` の見出しを青い行で出す */
export function DiffHunkRows(props: Props) {
  return (
    <tbody>
      <tr className="bg-blue-50 text-blue-900/70">
        <td colSpan={2} className="select-none px-2" />
        <td className="whitespace-pre-wrap break-all px-2 py-1">{props.hunk.header}</td>
      </tr>
      {props.hunk.lines.map((line, index) => (
        <DiffLineRow key={`${index}-${line.oldNumber}-${line.newNumber}`} line={line} />
      ))}
    </tbody>
  )
}
