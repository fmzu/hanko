import { zValidator } from "@hono/zod-validator"
import { readCheckLog } from "@hanko/core/check/read-check-log"
import { Hono } from "hono"
import { z } from "zod"
import type { ApiContext } from "#/types"
import { withRegisteredRepo } from "#/with-registered-repo"

const logQuery = z.object({ repo: z.string(), id: z.string(), head: z.string(), log: z.string() })

/** 確認のログ1つ。結果に載っているログのファイルだけ読む。repo は登録したリポジトリだけ */
export function prLogRoute(context: ApiContext) {
  return new Hono().get("/log", zValidator("query", logQuery), async (c) => {
    const query = c.req.valid("query")
    const log = await withRegisteredRepo(context.reposFile, query.repo, (cwd) =>
      readCheckLog({ cwd, prId: query.id, headSha: query.head, logFile: query.log }),
    )

    if (log instanceof Error) {
      return c.json({ error: log.message }, 400)
    }

    return c.json({ log })
  })
}
