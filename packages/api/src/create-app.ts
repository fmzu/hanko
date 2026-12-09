import { Hono } from "hono"
import { createGuard } from "#/create-guard"
import { issuesRoutes } from "#/issues-routes"
import { readWebFile } from "#/read-web-file"
import { mergesRoutes } from "#/merges-routes"
import { prsRoutes } from "#/prs-routes"
import { reposRoutes } from "#/repos-routes"
import type { ApiContext } from "#/types"

/** serve が待ち受ける API と画面のファイル。手元の画面からの要求だけ受け、処理は packages/core を呼ぶだけ */
export function createApp(context: ApiContext) {
  return new Hono()
    .use(createGuard(context.port))
    .route("/api/repos", reposRoutes(context))
    .route("/api/prs", prsRoutes(context))
    .route("/api/issues", issuesRoutes(context))
    .route("/api/merges", mergesRoutes(context))
    .get("*", async (c) => {
      const file = await readWebFile(context.webFiles, new URL(c.req.url).pathname)

      if (file === null) {
        return c.notFound()
      }

      return c.body(file.stream(), 200, { "content-type": file.type })
    })
}

/** 画面（hono/client）が使う API の型 */
export type AppType = ReturnType<typeof createApp>
