import { IssueDetail } from "@/issue/issue-detail"
import { IssueList } from "@/issue/issue-list"
import { PrBoard } from "@/pr/pr-board"
import { PrDetail } from "@/pr/pr-detail"
import type { Route } from "@/route/types"
import { SectionBoundary } from "@/shell/section-boundary"

type Props = {
  route: Route & { repo: string }
}

/** 画面の場所に合わせて、PR の一覧・詳細、Issue の一覧・詳細のどれかを出す（区切りごとに読みこみ中と失敗を出す） */
export function RouteView(props: Props) {
  const route = props.route

  return (
    <SectionBoundary key={`${route.repo}:${route.view}:${route.id}`}>
      {route.view === "prs" ? <PrBoard repo={route.repo} /> : null}
      {route.view === "pr" && route.id !== null ? (
        <PrDetail repo={route.repo} prId={route.id} />
      ) : null}
      {route.view === "issues" ? <IssueList repo={route.repo} /> : null}
      {route.view === "issue" && route.id !== null ? (
        <IssueDetail repo={route.repo} issueId={route.id} />
      ) : null}
    </SectionBoundary>
  )
}
