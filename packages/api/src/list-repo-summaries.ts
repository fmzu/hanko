import { basename } from "node:path"
import { readRepos } from "@hanko/core/registry/read-repos"

/** 登録したリポジトリを、画面で切り替える名前（フォルダの名前）つきで並べる */
export async function listRepoSummaries(
  reposFile: string,
): Promise<ReadonlyArray<{ path: string; name: string }> | Error> {
  const repos = await readRepos(reposFile)

  if (repos instanceof Error) {
    return repos
  }

  return repos.map((path) => ({ path, name: basename(path) }))
}
