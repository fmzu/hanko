import type { Author } from "#/event/types"
import { mergeOnce } from "#/merge/merge-once"
import { pullForMerge } from "#/merge/pull-for-merge"
import type { MergedPr } from "#/merge/types"
import { getPr } from "#/pr/get-pr"

type Props = {
  cwd: string
  remote: string
  author: Author
  prId: string
}

/** 何回目の試しか。入れ先が先に動いて弾かれたら、受け取ってやり直す（3回まで） */
const attempts = [1, 2, 3]

/**
 * PR を1件マージする。毎回、置き場のブランチと記録を受け取ってから試す（今の先頭と記録で判定するため）。
 * 入れ先が先に動いていて送れなかったら、受け取ってやり直す（設計書 6.5 の 3）。
 */
export async function mergePr(props: Props): Promise<MergedPr | Error> {
  for (const attempt of attempts) {
    const pulled = await pullForMerge(props)
    const pr = pulled ?? (await getPr(props)) ?? new Error(`PR が見つからない: ${props.prId}`)

    if (pr instanceof Error) {
      return pr
    }

    const tried = await mergeOnce({ ...props, pr })

    if (tried instanceof Error || tried.status === "merged") {
      return tried instanceof Error ? tried : tried.merged
    }

    if (attempt === attempts.length) {
      return new Error(`入れ先が動き続けて、${attempts.length} 回試しても送れない`)
    }
  }

  return new Error("試す回数が決まっていない")
}
