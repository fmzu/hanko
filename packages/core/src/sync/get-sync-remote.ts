import { runGit } from "#/git/run-git"

/**
 * hanko の記録を受け渡す remote の名前。git config の `hanko.remote` があればそれ、無ければ `origin`。
 * 共有フォルダの置き場を origin 以外の名前で登録している人のために変えられるようにする。
 */
export async function getSyncRemote(cwd: string): Promise<string> {
  const output = await runGit({ cwd, args: ["config", "hanko.remote"], input: null })
  const remote = output.stdout.trim()

  return output.exitCode === 0 && remote !== "" ? remote : "origin"
}
