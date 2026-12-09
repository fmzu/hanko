import { zValidator } from "@hono/zod-validator"
import { Hono } from "hono"
import { z } from "zod"
import { readPrDiff } from "#/read-pr-diff"
import type { ApiContext } from "#/types"
import { withRegisteredRepo } from "#/with-registered-repo"

const prQuery = z.object({ repo: z.string(), id: z.string() })

/** PR の差分（入れ先と分かれたところから head まで）と、自動で作られるファイルの指定。repo は登録したリポジトリだけ */
export function prDiffRoute(context: ApiContext) {
  return new Hono().get("/diff", zValidator("query", prQuery), async (c) => {
    const query = c.req.valid("query")
    const result = await withRegisteredRepo(context.reposFile, query.repo, (cwd) =>
      readPrDiff({ cwd, prId: query.id }),
    )

    if (result instanceof Error) {
      return c.json({ error: result.message }, 400)
    }

    return c.json(result)
  })
}
