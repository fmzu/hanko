import { expect, test } from "bun:test"
import { mkdtemp, readdir } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { readRepos } from "#/registry/read-repos"
import { writeRepos } from "#/registry/write-repos"

test("フォルダが無くても作って書き、書きかけのファイルを残さない", async () => {
  const directory = join(await mkdtemp(join(tmpdir(), "hanko-registry-")), "hanko")
  const file = join(directory, "repos.json")

  expect(await writeRepos(file, ["/a", "/b"])).toBeNull()

  expect(await readRepos(file)).toEqual(["/a", "/b"])
  expect(await readdir(directory)).toEqual(["repos.json"])
})

test("書けなければ Error", async () => {
  const directory = await mkdtemp(join(tmpdir(), "hanko-registry-"))

  await Bun.write(join(directory, "file"), "")

  expect(await writeRepos(join(directory, "file", "repos.json"), ["/a"])).toBeInstanceOf(Error)
})
