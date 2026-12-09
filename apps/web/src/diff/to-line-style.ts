import type { DiffLine } from "@/diff/types"

/** 行の種類ごとの色（本文・行番号）と、行の頭の印 */
export function toLineStyle(kind: DiffLine["kind"]): { row: string; number: string; mark: string } {
  const styles: Record<DiffLine["kind"], { row: string; number: string; mark: string }> = {
    add: { row: "bg-green-50", number: "bg-green-100 text-green-900/60", mark: "+" },
    remove: { row: "bg-red-50", number: "bg-red-100 text-red-900/60", mark: "-" },
    context: { row: "", number: "text-muted-foreground", mark: " " },
    note: { row: "text-muted-foreground italic", number: "", mark: "" },
  }
  return styles[kind]
}
