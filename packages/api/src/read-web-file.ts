import type { WebFiles } from "#/types"

/**
 * 画面のファイルを読む（`/` は index.html）。webFiles に載っているものだけ配る（パスをたどって外のファイルを読ませない）。
 * 載っていない・ファイルが消えていれば null
 */
export async function readWebFile(webFiles: WebFiles, pathname: string): Promise<Blob | null> {
  const urlPath = pathname === "/" ? "/index.html" : pathname
  const filePath = webFiles.get(urlPath)

  if (filePath === undefined) {
    return null
  }

  const file = Bun.file(filePath)

  if (!(await file.exists())) {
    return null
  }

  return file
}
