import type { Author, ReviewVerdict } from "#/event/types"
import type { EntityComment } from "#/issue/types"

/** PR に書かれたレビュー。判定は画面に出すだけで、承認の条件には数えない */
export type PrReview = {
  id: string
  author: Author
  at: string
  verdict: ReviewVerdict
  body: string
}

/** PR の状態。マージ済み・閉じたものは serve が見回らない */
export type PrState = "open" | "closed" | "merged"

/**
 * 出来事を順に当てて組み立てた、PR の今の状態。
 * headSha は記録された最後の head（作成時か、serve が記録した「head が動いた」）。
 * 元のブランチの今の先頭とは違うことがある（まだ記録されていない動き）。
 */
export type Pr = {
  id: string
  title: string
  body: string
  sourceBranch: string
  targetBranch: string
  issueId: string | null
  author: Author
  createdAt: string
  updatedAt: string
  createdHeadSha: string
  headSha: string
  state: PrState
  /** マージされた入れ先のコミット（pr.merged の targetSha）。マージされていなければ null */
  mergedSha: string | null
  comments: ReadonlyArray<EntityComment>
  reviews: ReadonlyArray<PrReview>
  skippedCommits: ReadonlyArray<string>
}

/** 読めなかった PR と、その理由 */
export type PrFailure = {
  prId: string
  error: Error
}

/** 手元の PR の一覧。読めなかったものは分けて持つ */
export type PrListing = {
  prs: ReadonlyArray<Pr>
  failures: ReadonlyArray<PrFailure>
}

/** PR を出すときに渡すもの */
export type PrRequest = {
  cwd: string
  remote: string
  author: Author
  title: string
  body: string
  sourceBranch: string
  targetBranch: string
  issueId: string | null
}
