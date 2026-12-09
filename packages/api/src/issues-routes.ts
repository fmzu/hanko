import { Hono } from "hono"
import { issueDetailRoute } from "#/issue-detail-route"
import { issueListRoute } from "#/issue-list-route"
import type { ApiContext } from "#/types"

/** Issue の一覧と詳細（見るだけ） */
export function issuesRoutes(context: ApiContext) {
  return new Hono().route("/", issueListRoute(context)).route("/", issueDetailRoute(context))
}
