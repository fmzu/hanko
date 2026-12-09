/** 差分の1行。番号は、消した行は前の番号だけ、足した行は後の番号だけ持つ。note は「改行が無い」などの git の注記 */
export type DiffLine = {
  kind: "add" | "remove" | "context" | "note"
  text: string
  oldNumber: number | null
  newNumber: number | null
}

/** `@@ -1,3 +1,4 @@` から始まる、ひとまとまり */
export type DiffHunk = {
  header: string
  lines: ReadonlyArray<DiffLine>
}

/** 1ファイルの差分。足したファイルは oldPath が、消したファイルは newPath が null */
export type DiffFile = {
  oldPath: string | null
  newPath: string | null
  /** モード（実行できるかなど）が変わったときの前と後。変わっていなければ null */
  modeChange: { old: string; new: string } | null
  binary: boolean
  hunks: ReadonlyArray<DiffHunk>
  additions: number
  deletions: number
}
