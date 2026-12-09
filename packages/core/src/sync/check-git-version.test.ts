import { expect, test } from "bun:test"
import { checkGitVersion } from "#/sync/check-git-version"
import { makeTempRepo } from "#/test/make-temp-repo"

test("入っている git が 2.38 以上なら true", async () => {
  const cwd = await makeTempRepo()

  expect(await checkGitVersion(cwd)).toBe(true)
})
