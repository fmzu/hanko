import { gitText } from "#/git/git-text"
import { parseGitVersion } from "#/sync/parse-git-version"
import { isSupportedGitVersion } from "#/sync/is-supported-git-version"

/** 入っている git が hanko で使える版か確かめる。使えなければ理由つきの Error */
export async function checkGitVersion(cwd: string): Promise<true | Error> {
  const versionText = await gitText({ cwd, args: ["--version"], input: null })

  if (versionText instanceof Error) {
    return versionText
  }

  const version = parseGitVersion(versionText)

  if (version === null || !isSupportedGitVersion(version)) {
    return new Error(`git 2.38 以上が要る（今: ${versionText}）`)
  }

  return true
}
