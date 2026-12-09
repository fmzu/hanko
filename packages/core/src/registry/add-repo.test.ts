import { expect, test } from "bun:test"
import { mkdir, mkdtemp } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { gitText } from "#/git/git-text"
import { addRepo } from "#/registry/add-repo"
import { readRepos } from "#/registry/read-repos"
import { makeTempRepo } from "#/test/make-temp-repo"

test("git の一番上で登録し、同じものは重ねない。リポジトリでなければ Error", async () => {
  const file = join(await mkdtemp(join(tmpdir(), "hanko-registry-")), "hanko", "repos.json")
  const repo = await makeTempRepo()
  const top = String(
    await gitText({ cwd: repo, args: ["rev-parse", "--show-toplevel"], input: null }),
  )

  await mkdir(join(repo, "sub"))

  expect(await addRepo({ file, directory: join(repo, "sub") })).toBe(top)
  expect(await addRepo({ file, directory: repo })).toBe(top)
  expect(await readRepos(file)).toEqual([top])
  expect(
    await addRepo({ file, directory: await mkdtemp(join(tmpdir(), "hanko-plain-")) }),
  ).toBeInstanceOf(Error)
})
