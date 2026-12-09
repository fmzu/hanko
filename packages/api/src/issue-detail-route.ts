import { zValidator } from "@hono/zod-validator"
import { Hono } from "hono"
import { z } from "zod"
import { readIssueDetail } from "#/read-issue-detail"
import type { ApiContext } from "#/types"
import { withRegisteredRepo } from "#/with-registered-repo"

const issueQuery = z.object({ repo: z.string(), id: z.string() })

/** Issue の詳細（見るだけ）。repo は登録したリポジトリだけ */
export function issueDetailRoute(context: ApiContext) {
  return new Hono().get("/detail", zValidator("query", issueQuery), async (c) => {
    const query = c.req.valid("query")
    const issue = await withRegisteredRepo(context.reposFile, query.repo, (cwd) =>
      readIssueDetail(cwd, query.id),
    )

    if (issue instanceof Error) {
      return c.json({ error: issue.message }, 400)
    }

    return c.json({ issue })
  })
}
