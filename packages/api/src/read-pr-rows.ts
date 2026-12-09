import { listPrs } from "@hanko/core/pr/list-prs"
import { getSyncRemote } from "@hanko/core/sync/get-sync-remote"
import { readPrRow } from "#/read-pr-row"
import type { PrRow } from "#/types"

type Props = {
  cwd: string
  /** true なら閉じた・マージ済みも出す */
  all: boolean
}

/**
 * 承認待ちの一覧の行を、新しく動いた順に作る。置き場から受け取りはしない（受け取るのは serve の見回り。
 * 一覧を開くたびに置き場へ行くと遅く、見回りと同時に ref を書くことになるため）。読めなかった PR は failures に出す。
 */
export async function readPrRows(
  props: Props,
): Promise<{ prs: ReadonlyArray<PrRow>; failures: ReadonlyArray<string> } | Error> {
  const listed = await listPrs(props.cwd)

  if (listed instanceof Error) {
    return listed
  }

  const remote = await getSyncRemote(props.cwd)
  const shown = listed.prs.filter((pr) => props.all || pr.state === "open")
  const prs = await Promise.all(shown.map((pr) => readPrRow({ cwd: props.cwd, remote, pr })))
  const failures = listed.failures.map((failure) => `${failure.prId}: ${failure.error.message}`)

  return { prs: prs.toSorted((a, b) => b.updatedAt.localeCompare(a.updatedAt)), failures }
}
