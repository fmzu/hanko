import { readRepos } from "@hanko/core/registry/read-repos"

/** 画面から来たリポジトリのパスが、登録したものかを確かめる（登録していない場所の git を触らせない） */
export async function resolveRepo(reposFile: string, repo: string): Promise<string | Error> {
  const repos = await readRepos(reposFile)

  if (repos instanceof Error) {
    return repos
  }

  return repos.includes(repo) ? repo : new Error(`登録していないリポジトリ: ${repo}`)
}
