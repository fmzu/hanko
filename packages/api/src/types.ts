import type { CheckResult } from "@hanko/core/check/types"
import type { MergeProblem } from "@hanko/core/merge/types"
import type { RepoLocks } from "@hanko/core/lock/types"
import type { PrState } from "@hanko/core/pr/types"
import type { MergeOutcome } from "@hanko/core/merge/types"

/** まとめてマージ1回分の進み具合。serve のメモリにだけ持つ（終われば記録は git に残る） */
export type MergeJob = {
  id: string
  repo: string
  prIds: ReadonlyArray<string>
  status: "running" | "done"
  outcomes: ReadonlyArray<MergeOutcome>
  warnings: ReadonlyArray<string>
}

/**
 * 画面のファイルの URL のパス（`/index.html`・`/assets/…`）→ 中身のファイルのパス。
 * 開発では組み立てたフォルダのファイル、実行ファイルでは中に埋め込んだファイルを指す。ここに無いものは配らない
 */
export type WebFiles = ReadonlyMap<string, string>

/** API が使う、serve のプロセスに1つずつのもの */
export type ApiContext = {
  /** 画面のファイル。空なら API だけ動く */
  webFiles: WebFiles
  /** 待ち受けているポート（Host・Origin の確かめに使う） */
  port: number
  /** 登録したリポジトリの一覧のファイル */
  reposFile: string
  /** 見回りと共有する、リポジトリごとの順番待ち */
  locks: RepoLocks
  /** まとめてマージの ID → 進み具合 */
  jobs: Map<string, MergeJob>
}

/**
 * 承認待ちの一覧の1行。check は今の head の確認の結果（まだ無ければ null）。
 * problems はまだマージできない理由（衝突・確認が通っていない・設定が変わったなど）。開いていない PR では空。
 */
export type PrRow = {
  id: string
  title: string
  state: PrState
  sourceBranch: string
  targetBranch: string
  issueId: string | null
  /** 紐づく Issue の題名。紐づいていない・読めなければ null */
  issueTitle: string | null
  updatedAt: string
  headSha: string
  check: CheckResult | null
  problems: ReadonlyArray<MergeProblem>
  approvable: boolean
}
