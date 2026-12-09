import { zValidator } from "@hono/zod-validator"
import { Hono } from "hono"
import { z } from "zod"
import { readPrDetail } from "#/read-pr-detail"
import type { ApiContext } from "#/types"
import { withRegisteredRepo } from "#/with-registered-repo"

const prQuery = z.object({ repo: z.string(), id: z.string() })

/** PR の詳細（頼んだ Issue・変わったファイル・一覧と同じ判定）。repo は登録したリポジトリだけ */
export function prDetailRoute(context: ApiContext) {
  return new Hono().get("/detail", zValidator("query", prQuery), async (c) => {
    const query = c.req.valid("query")
    const detail = await withRegisteredRepo(context.reposFile, query.repo, (cwd) =>
      readPrDetail({ cwd, prId: query.id }),
    )

    if (detail instanceof Error) {
      return c.json({ error: detail.message }, 400)
    }

    return c.json(detail)
  })
}
