import { Hono } from "hono"
import { prDetailRoute } from "#/pr-detail-route"
import { prDiffRoute } from "#/pr-diff-route"
import { prListRoute } from "#/pr-list-route"
import { prLogRoute } from "#/pr-log-route"
import type { ApiContext } from "#/types"

/** PR の一覧・詳細・差分・確認のログ */
export function prsRoutes(context: ApiContext) {
  return new Hono()
    .route("/", prListRoute(context))
    .route("/", prDetailRoute(context))
    .route("/", prDiffRoute(context))
    .route("/", prLogRoute(context))
}
