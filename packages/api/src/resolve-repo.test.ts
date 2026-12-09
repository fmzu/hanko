import { expect, test } from "bun:test"
import { resolveRepo } from "#/resolve-repo"
import { makeApiContext } from "#/test/make-api-context"

test("登録したリポジトリだけ通す", async () => {
  const context = await makeApiContext(["/a"])

  expect(await resolveRepo(context.reposFile, "/a")).toBe("/a")
  expect(String(await resolveRepo(context.reposFile, "/etc"))).toBe(
    "Error: 登録していないリポジトリ: /etc",
  )
})
