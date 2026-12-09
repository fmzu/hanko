import type { MergeJob } from "#/types"

/** テスト用に、走り始めたばかりのまとめてマージを作り、進み具合に入れる */
export function addMergeJob(
  jobs: Map<string, MergeJob>,
  repo: string,
  prIds: ReadonlyArray<string>,
): MergeJob {
  const job: MergeJob = { id: "job", repo, prIds, status: "running", outcomes: [], warnings: [] }

  jobs.set(job.id, job)

  return job
}
