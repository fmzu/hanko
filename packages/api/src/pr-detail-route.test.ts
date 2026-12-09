import { expect, test } from "bun:test"
import { makeTempRepo } from "@hanko/core/test/make-temp-repo"
import { prDetailRoute } from "#/pr-detail-route"
import { makeApiContext } from "#/test/make-api-context"

test("無い PR・登録していないリポジトリは 400 で理由を返す（ある PR は prs-routes のテストで確かめる）", async () => {
  const cwd = await makeTempRepo()
  const route = prDetailRoute(await makeApiContext([cwd]))
  const missing = await route.request(
    `/detail?repo=${encodeURIComponent(cwd)}&id=${"f".repeat(32)}`,
  )

  expect(missing.status).toBe(400)
  expect(await missing.json()).toHaveProperty("error")
  expect((await route.request(`/detail?repo=%2Fetc&id=${"f".repeat(32)}`)).status).toBe(400)
})
