import type { Author } from "@hanko/core/event/types"
import { withProcessLock } from "@hanko/core/lock/with-process-lock"
import { withRepoLock } from "@hanko/core/lock/with-repo-lock"
import { mergePrs } from "@hanko/core/merge/merge-prs"
import type { MergeReport } from "@hanko/core/merge/types"
import { getSyncRemote } from "@hanko/core/sync/get-sync-remote"
import type { ApiContext, MergeJob } from "#/types"
import { updateMergeJob } from "#/update-merge-job"

type Props = {
  context: ApiContext
  job: MergeJob
  author: Author
}

/** 同じリポジトリの見回りと重ならないように（別のプロセスの見回りや CLI のマージが鍵を持っている間は待って）、まとめてマージを流す。1件決まるたびに進み具合へ足す。思わぬ例外は Error */
export async function mergeInLock(props: Props): Promise<MergeReport | Error> {
  const repo = props.job.repo
  const addOutcome = (outcome: MergeReport["outcomes"][number]) =>
    updateMergeJob(props.context.jobs, props.job.id, (current) => ({
      ...current,
      outcomes: [...current.outcomes, outcome],
    }))
  const merge = async () =>
    mergePrs({
      cwd: repo,
      remote: await getSyncRemote(repo),
      author: props.author,
      prIds: props.job.prIds,
      onOutcome: addOutcome,
    })
  const mergeWithKey = () =>
    withProcessLock({ cwd: repo, purpose: "merge", wait: true, onWait: () => {} }, merge)

  return withRepoLock({ locks: props.context.locks, repo }, mergeWithKey).catch(
    (error) => new Error(`マージの途中で止まった: ${String(error)}`),
  )
}
