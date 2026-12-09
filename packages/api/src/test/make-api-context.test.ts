import { expect, test } from "bun:test"
import { readRepos } from "@hanko/core/registry/read-repos"
import { makeApiContext } from "#/test/make-api-context"

test("登録したリポジトリを読める設定ファイルを作る", async () => {
  const context = await makeApiContext(["/a"])

  expect(await readRepos(context.reposFile)).toEqual(["/a"])
  expect(context.jobs.size).toBe(0)
})
