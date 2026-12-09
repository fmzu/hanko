import type { MergeJob } from "#/types"

/** テスト用に、まとめてマージが done になるまで待つ（10 秒で諦めて投げる） */
export async function waitMergeJob(jobs: Map<string, MergeJob>, id: string): Promise<MergeJob> {
  for (const _ of Array.from({ length: 200 })) {
    const job = jobs.get(id)

    if (job?.status === "done") {
      return job
    }

    await Bun.sleep(50)
  }

  throw new Error(`まとめてマージが終わらない: ${id}`)
}
