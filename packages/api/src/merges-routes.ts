import { zValidator } from "@hono/zod-validator"
import { Hono } from "hono"
import { z } from "zod"
import { resolveRepo } from "#/resolve-repo"
import { startMergeJob } from "#/start-merge-job"
import type { ApiContext } from "#/types"

const mergeRequest = z.object({ repo: z.string(), prIds: z.array(z.string()).min(1) })

/** まとめてマージを始める（人が画面で選んだ順）と、その進み具合を読む。マージを始められるのはこの画面からだけ */
export function mergesRoutes(context: ApiContext) {
  return new Hono()
    .post("/", zValidator("json", mergeRequest), async (c) => {
      const request = c.req.valid("json")
      const repo = await resolveRepo(context.reposFile, request.repo)

      if (repo instanceof Error) {
        return c.json({ error: repo.message }, 400)
      }

      return c.json({ job: startMergeJob(context, repo, request.prIds) })
    })
    .get("/:id", (c) => {
      const job = context.jobs.get(c.req.param("id")) ?? null

      if (job === null) {
        return c.json({ error: "まとめてマージが見つからない" }, 404)
      }

      return c.json({ job })
    })
}
