import type { MergeJob } from "#/types"

/** まとめてマージの進み具合を書きかえる（画面が読みに来るたびに、その時の中身を返せるように丸ごと差しかえる） */
export function updateMergeJob(
  jobs: Map<string, MergeJob>,
  id: string,
  change: (job: MergeJob) => MergeJob,
): void {
  const job = jobs.get(id)

  if (job !== undefined) {
    jobs.set(id, change(job))
  }
}
