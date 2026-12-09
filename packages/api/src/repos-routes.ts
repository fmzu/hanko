import { zValidator } from "@hono/zod-validator"
import { withRepoLock } from "@hanko/core/lock/with-repo-lock"
import { addRepo } from "@hanko/core/registry/add-repo"
import { Hono } from "hono"
import { z } from "zod"
import { listRepoSummaries } from "#/list-repo-summaries"
import type { ApiContext } from "#/types"

/** リポジトリの登録（一覧と、フォルダのパスで足す）。足すのは1つずつ順に（同時に足して片方が消えないように） */
export function reposRoutes(context: ApiContext) {
  return new Hono()
    .get("/", async (c) => {
      const repos = await listRepoSummaries(context.reposFile)

      if (repos instanceof Error) {
        return c.json({ error: repos.message }, 500)
      }

      return c.json({ repos })
    })
    .post("/", zValidator("json", z.object({ path: z.string().min(1) })), async (c) => {
      const directory = c.req.valid("json").path
      const added = await withRepoLock({ locks: context.locks, repo: context.reposFile }, () =>
        addRepo({ file: context.reposFile, directory }),
      )

      if (added instanceof Error) {
        return c.json({ error: added.message }, 400)
      }

      return c.json({ path: added })
    })
}
