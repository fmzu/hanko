import { isAbsolute, relative } from "node:path"

/** path が directory そのものか、その中にあるか（どちらも絶対パスで、実際の場所にそろえたもの） */
export function isInsideDirectory(path: string, directory: string): boolean {
  const fromDirectory = relative(directory, path)

  return !fromDirectory.startsWith("..") && !isAbsolute(fromDirectory)
}
