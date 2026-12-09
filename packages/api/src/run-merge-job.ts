import { getAuthor } from "@hanko/core/git/get-author"
import { mergeInLock } from "#/merge-in-lock"
import type { ApiContext, MergeJob } from "#/types"
import { updateMergeJob } from "#/update-merge-job"

/** まとめてマージを流し、終わったら done にする（書いた人が分からない・思わぬ例外も、warnings に出して done にする） */
export async function runMergeJob(context: ApiContext, job: MergeJob): Promise<void> {
  const author = await getAuthor(job.repo)

  if (author instanceof Error) {
    updateMergeJob(context.jobs, job.id, (current) => ({
      ...current,
      status: "done",
      warnings: [author.message],
    }))
    return
  }

  const report = await mergeInLock({ context, job, author })
  const warnings = report instanceof Error ? [report.message] : report.warnings

  updateMergeJob(context.jobs, job.id, (current) => ({ ...current, status: "done", warnings }))
}
