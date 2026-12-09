import { expect, test } from "bun:test"
import { mkdtemp } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { readRepos } from "#/registry/read-repos"

test("無ければ空、読めれば一覧、形が違えば Error", async () => {
  const directory = await mkdtemp(join(tmpdir(), "hanko-registry-"))
  const file = join(directory, "repos.json")

  expect(await readRepos(file)).toEqual([])

  await Bun.write(file, JSON.stringify({ repos: ["/a"] }))

  expect(await readRepos(file)).toEqual(["/a"])

  await Bun.write(file, "{")

  expect(await readRepos(file)).toBeInstanceOf(Error)
})
