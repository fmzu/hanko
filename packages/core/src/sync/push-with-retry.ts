import { pushOnce } from "#/sync/push-once"
import { pullHanko } from "#/sync/pull-hanko"
import { isRetryableRejection } from "#/sync/is-retryable-rejection"
import type { PushResult } from "#/sync/types"

type Props = {
  cwd: string
  remote: string
}

const maxAttempts = 8

/**
 * 手元の hanko の記録を置き場へ送る。先を越された・置き場のロックが取れなかったために断られた ref があれば、
 * 少し待って受け取り、手元とつないでから送り直す。待つ時間は回ごとに延ばし、ばらつかせる（同時に送った相手と、また同じ瞬間にぶつからないため）。
 * 送り直しても通らない理由なら、そのまま返す。
 */
export async function pushWithRetry(props: Props): Promise<PushResult | Error> {
  for (const attempt of Array.from({ length: maxAttempts }, (_, index) => index + 1)) {
    const rejected = await pushOnce(props)

    if (rejected instanceof Error) {
      return rejected
    }

    if (attempt === maxAttempts || !rejected.some((entry) => isRetryableRejection(entry.reason))) {
      return { rejectedRefs: rejected }
    }

    await Bun.sleep(Math.random() * 150 * attempt)

    const pulled = await pullHanko(props)

    if (pulled instanceof Error) {
      return pulled
    }
  }

  return new Error("送る回数の上限に届いた")
}
