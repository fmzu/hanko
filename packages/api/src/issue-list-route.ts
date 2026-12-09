import { zValidator } from "@hono/zod-validator"
import { listIssues } from "@hanko/core/issue/list-issues"
import { Hono } from "hono"
import { z } from "zod"
import { toIssueListing } from "#/to-issue-listing"
import type { ApiContext } from "#/types"
import { withRegisteredRepo } from "#/with-registered-repo"

const repoQuery = z.object({ repo: z.string() })

/** Issue の一覧（見るだけ）。repo は登録したリポジトリだけ */
export function issueListRoute(context: ApiContext) {
  return new Hono().get("/", zValidator("query", repoQuery), async (c) => {
    const repo = c.req.valid("query").repo
    const listed = await withRegisteredRepo(context.reposFile, repo, listIssues)

    if (listed instanceof Error) {
      return c.json({ error: listed.message }, 400)
    }

    return c.json(toIssueListing(listed))
  })
}
