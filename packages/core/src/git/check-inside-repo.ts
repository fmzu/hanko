import { runGit } from "#/git/run-git"

/** そのフォルダが git のリポジトリの中か確かめる。外なら、どこで動かせばよいかを伝える Error */
export async function checkInsideRepo(cwd: string): Promise<true | Error> {
  const output = await runGit({ cwd, args: ["rev-parse", "--git-dir"], input: null })

  if (output.exitCode !== 0) {
    return new Error(`git のリポジトリの中で動かしてください（今のフォルダ: ${cwd}）`)
  }

  return true
}
