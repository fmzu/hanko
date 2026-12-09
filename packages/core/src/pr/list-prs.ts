import { getPr } from "#/pr/get-pr"
import { listPrIds } from "#/pr/list-pr-ids"
import type { Pr, PrFailure, PrListing } from "#/pr/types"

/**
 * 手元にある PR を全部読み、更新の新しい順に返す（承認待ちを見る人が、動いたものから見られるように）。
 * 読めない PR は理由と一緒に分けて返す（1件が壊れていても一覧を出すため）。
 */
export async function listPrs(cwd: string): Promise<PrListing | Error> {
  const prIds = await listPrIds(cwd)

  if (prIds instanceof Error) {
    return prIds
  }

  const prs: Array<Pr> = []
  const failures: Array<PrFailure> = []

  for (const prId of prIds) {
    const pr = (await getPr({ cwd, prId })) ?? new Error("PR が見つからない")

    if (pr instanceof Error) {
      failures.push({ prId, error: pr })
      continue
    }

    prs.push(pr)
  }

  return {
    prs: prs.toSorted((left, right) => right.updatedAt.localeCompare(left.updatedAt)),
    failures,
  }
}
