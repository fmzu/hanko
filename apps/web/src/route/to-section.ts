import type { Route } from "@/route/types"

/** 画面の場所が、PR と Issue のどちらの区切りか（一覧も詳細も同じ区切り） */
export function toSection(view: Route["view"]): "prs" | "issues" {
  return view === "issues" || view === "issue" ? "issues" : "prs"
}
