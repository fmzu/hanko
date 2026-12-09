import { expect, test } from "bun:test"
import { makeApiContext } from "#/test/make-api-context"
import { withRegisteredRepo } from "#/with-registered-repo"

test("登録したリポジトリのときだけ流す", async () => {
  const context = await makeApiContext(["/a"])
  const task = async (repo: string) => `流した: ${repo}`

  expect(await withRegisteredRepo(context.reposFile, "/a", task)).toBe("流した: /a")
  expect(await withRegisteredRepo(context.reposFile, "/b", task)).toBeInstanceOf(Error)
})
