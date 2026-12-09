import { expect, test } from "bun:test"
import { mkdtemp } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { checkInsideRepo } from "#/git/check-inside-repo"
import { makeTempRepo } from "#/test/make-temp-repo"

test("リポジトリの中なら true", async () => {
  expect(await checkInsideRepo(await makeTempRepo())).toBe(true)
})

test("リポジトリの外なら、フォルダの名前を入れた Error", async () => {
  const outside = await mkdtemp(join(tmpdir(), "hanko-outside-"))
  const checked = await checkInsideRepo(outside)

  expect(checked).toBeInstanceOf(Error)
  expect(String(checked)).toContain(outside)
})
