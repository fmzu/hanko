import { unquoteGitPath } from "@/diff/unquote-git-path"

/** `--- a/path`・`+++ b/path` の行からパスを読む。`/dev/null`（足した・消したファイルの側）は null */
export function readDiffPath(line: string): string | null {
  const prefixedPath = unquoteGitPath(line.slice(4).replace(/\t$/, ""))

  if (prefixedPath === "/dev/null") {
    return null
  }

  return prefixedPath.replace(/^[ab]\//, "")
}
