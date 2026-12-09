/** hanko が使える git の版か。`git merge-tree --write-tree` を使うので 2.38 以上 */
export function isSupportedGitVersion(version: { major: number; minor: number }): boolean {
  if (version.major !== 2) {
    return version.major > 2
  }

  return version.minor >= 38
}
