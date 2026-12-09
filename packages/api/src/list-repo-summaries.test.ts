import { expect, test } from "bun:test"
import { join } from "node:path"
import { listRepoSummaries } from "#/list-repo-summaries"
import { makeApiContext } from "#/test/make-api-context"

test("フォルダの名前つきで並べる", async () => {
  const context = await makeApiContext([join("/work", "app")])

  expect(await listRepoSummaries(context.reposFile)).toEqual([
    { path: join("/work", "app"), name: "app" },
  ])
})
