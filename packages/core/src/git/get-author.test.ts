import { expect, test } from "bun:test"
import { getAuthor } from "#/git/get-author"
import { gitText } from "#/git/git-text"
import { makeTempRepo } from "#/test/make-temp-repo"

test("git の設定から名前とメールを読む", async () => {
  expect(await getAuthor(await makeTempRepo())).toEqual({
    name: "テスト",
    email: "test@example.com",
  })
})

test("メールが無ければ Error", async () => {
  const cwd = await makeTempRepo()

  await gitText({ cwd, args: ["config", "user.email", ""], input: null })

  expect(await getAuthor(cwd)).toBeInstanceOf(Error)
})
