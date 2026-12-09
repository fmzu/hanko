import { expect, test } from "bun:test"
import { makeTempRepo } from "@hanko/core/test/make-temp-repo"
import { prLogRoute } from "#/pr-log-route"
import { makeApiContext } from "#/test/make-api-context"

test("結果に載っていないログ・登録していないリポジトリは 400（ある PR は prs-routes のテストで確かめる）", async () => {
  const cwd = await makeTempRepo()
  const route = prLogRoute(await makeApiContext([cwd]))
  const query = `id=${"f".repeat(32)}&head=${"1".repeat(40)}&log=../../etc/passwd`

  expect((await route.request(`/log?repo=${encodeURIComponent(cwd)}&${query}`)).status).toBe(400)
  expect((await route.request(`/log?repo=%2Fetc&${query}`)).status).toBe(400)
})
