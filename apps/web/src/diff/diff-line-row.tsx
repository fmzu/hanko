import { toLineStyle } from "@/diff/to-line-style"
import type { DiffLine } from "@/diff/types"
import { cn } from "@/lib/utils"

type Props = {
  line: DiffLine
}

/** 差分の1行。前・後の行番号、印、本文を並べる。折り返した本文は印の右にそろえる */
export function DiffLineRow(props: Props) {
  const style = toLineStyle(props.line.kind)

  return (
    <tr className={style.row}>
      <td className={cn("w-12 select-none px-2 text-right align-top", style.number)}>
        {props.line.oldNumber}
      </td>
      <td className={cn("w-12 select-none px-2 text-right align-top", style.number)}>
        {props.line.newNumber}
      </td>
      <td className="px-2">
        <div className="flex">
          <span className="shrink-0 select-none pr-2">{style.mark}</span>
          <span className="min-w-0 whitespace-pre-wrap break-all">{props.line.text}</span>
        </div>
      </td>
    </tr>
  )
}
