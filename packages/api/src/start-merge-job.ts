import { runMergeJob } from "#/run-merge-job"
import type { ApiContext, MergeJob } from "#/types"

/** まとめてマージを始め、すぐに進み具合を返す（終わりを待たない。画面は ID で読みに来る） */
export function startMergeJob(
  context: ApiContext,
  repo: string,
  prIds: ReadonlyArray<string>,
): MergeJob {
  const job: MergeJob = {
    id: crypto.randomUUID(),
    repo,
    prIds,
    status: "running",
    outcomes: [],
    warnings: [],
  }

  context.jobs.set(job.id, job)
  void runMergeJob(context, job)

  return job
}
