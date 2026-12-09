import { parseDiffFile } from "@/diff/parse-diff-file"
import type { DiffFile } from "@/diff/types"

/** `git diff` の出力を、ファイルごとの差分に分けて読む */
export function parseDiff(text: string): ReadonlyArray<DiffFile> {
  const files: Array<Array<string>> = []
  for (const line of text.replace(/\n$/, "").split("\n")) {
    if (line.startsWith("diff --git ")) {
      files.push([line])
      continue
    }
    files.at(-1)?.push(line)
  }
  return files.map((lines) => parseDiffFile(lines))
}
