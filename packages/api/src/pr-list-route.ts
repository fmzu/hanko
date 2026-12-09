import { zValidator } from "@hono/zod-validator"
import { Hono } from "hono"
import { z } from "zod"
import { readPrRows } from "#/read-pr-rows"
import type { ApiContext } from "#/types"
import { withRegisteredRepo } from "#/with-registered-repo"

const listQuery = z.object({ repo: z.string(), all: z.enum(["0", "1"]) })

/** 承認待ちの一覧（all=1 なら閉じた・マージ済みも）。repo は登録したリポジトリだけ */
export function prListRoute(context: ApiContext) {
  return new Hono().get("/", zValidator("query", listQuery), async (c) => {
    const query = c.req.valid("query")
    const rows = await withRegisteredRepo(context.reposFile, query.repo, (cwd) =>
      readPrRows({ cwd, all: query.all === "1" }),
    )

    if (rows instanceof Error) {
      return c.json({ error: rows.message }, 400)
    }

    return c.json(rows)
  })
}
