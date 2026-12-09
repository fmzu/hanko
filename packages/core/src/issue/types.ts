import type { Author } from "#/event/types"

/** Issue と PR のコメント */
export type EntityComment = {
  id: string
  author: Author
  at: string
  body: string
}

/** 出来事を順に当てて組み立てた、Issue の今の状態 */
export type Issue = {
  id: string
  title: string
  body: string
  isClosed: boolean
  author: Author
  createdAt: string
  updatedAt: string
  comments: ReadonlyArray<EntityComment>
  /** 形が違って読み飛ばしたコミット（呼ぶ側が知らせる） */
  skippedCommits: ReadonlyArray<string>
}

/** 読めなかった Issue と、その理由 */
export type IssueFailure = {
  issueId: string
  error: Error
}

/** 手元の Issue の一覧。読めなかったものは分けて持つ */
export type IssueListing = {
  issues: ReadonlyArray<Issue>
  failures: ReadonlyArray<IssueFailure>
}
