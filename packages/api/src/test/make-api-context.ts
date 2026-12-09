import { mkdtemp } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { writeRepos } from "@hanko/core/registry/write-repos"
import type { ApiContext } from "#/types"

/** テスト用に、repos を登録した一時の設定ファイルと、空の順番待ち・マージの進み具合を持つ ApiContext を作る */
export async function makeApiContext(repos: ReadonlyArray<string>): Promise<ApiContext> {
  const reposFile = join(await mkdtemp(join(tmpdir(), "hanko-api-")), "repos.json")

  await writeRepos(reposFile, repos)

  return { webFiles: new Map(), port: 7420, reposFile, locks: new Map(), jobs: new Map() }
}
