import { resolveRepo } from "#/resolve-repo"

/** 登録したリポジトリのときだけ task を流す（登録していなければ、その理由の Error） */
export async function withRegisteredRepo<T>(
  reposFile: string,
  repo: string,
  task: (repo: string) => Promise<T | Error>,
): Promise<T | Error> {
  const resolved = await resolveRepo(reposFile, repo)

  if (resolved instanceof Error) {
    return resolved
  }

  return task(resolved)
}
