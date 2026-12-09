import type { RejectedRef } from "#/sync/types"

/**
 * `git push --porcelain` の出力から、断られた ref と理由を取り出す。
 * 行の形は `<印>\t<送り元>:<送り先>\t<要約>`。印が `!` の行が断られた ref。
 */
export function parsePushPorcelain(output: string): ReadonlyArray<RejectedRef> {
  const rejected: Array<RejectedRef> = []

  for (const columns of output.split("\n").map((line) => line.split("\t"))) {
    if (columns[0] === "!" && columns.length >= 3) {
      const destination = String(columns[1]).split(":")[1] ?? ""

      rejected.push({ ref: destination, reason: String(columns[2]) })
    }
  }

  return rejected
}
