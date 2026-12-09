/** 画面の場所。repo は選んだリポジトリ（まだ選んでいなければ null）、id は詳細を開いた PR・Issue */
export type Route = {
  repo: string | null
  view: "prs" | "pr" | "issues" | "issue"
  id: string | null
}
