import type { Pr } from "#/pr/types"

/** テスト用に、makeMergeRepo が返した PR をブランチの名前で取り出す。無ければ投げる */
export function pickPr(prs: Map<string, Pr>, name: string): Pr {
  const pr = prs.get(name)

  if (pr === undefined) {
    throw new Error(`テスト用の PR が無い: ${name}`)
  }

  return pr
}
