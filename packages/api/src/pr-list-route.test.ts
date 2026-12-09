import { expect, test } from "bun:test"
import { makeTempRepo } from "@hanko/core/test/make-temp-repo"
import { prListRoute } from "#/pr-list-route"
import { makeApiContext } from "#/test/make-api-context"

test("登録したリポジトリの一覧を返し、登録していない・all の形が違えば断る", async () => {
  const cwd = await makeTempRepo()
  const route = prListRoute(await makeApiContext([cwd]))
  const repo = encodeURIComponent(cwd)

  expect(await (await route.request(`/?repo=${repo}&all=0`)).json()).toEqual({
    prs: [],
    failures: [],
  })
  expect((await route.request("/?repo=%2Fetc&all=0")).status).toBe(400)
  expect((await route.request(`/?repo=${repo}&all=yes`)).status).toBe(400)
})
