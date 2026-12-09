import { mkdir, rename } from "node:fs/promises"
import { dirname } from "node:path"

/**
 * 登録したリポジトリの一覧を書く。書きかけで壊れないように、別のファイルに書いてから置きかえる（同時に書いても互いの一時ファイルを
 * 踏まないよう、一時ファイルの名前は毎回変える）。書けなければ（読み取り専用・容量不足など）Error。
 */
export async function writeRepos(
  file: string,
  repos: ReadonlyArray<string>,
): Promise<null | Error> {
  const temporary = `${file}.${crypto.randomUUID()}.tmp`

  try {
    await mkdir(dirname(file), { recursive: true })
    await Bun.write(temporary, `${JSON.stringify({ repos }, null, 2)}\n`)
    await rename(temporary, file)
    return null
  } catch (error) {
    return new Error(`登録したリポジトリの一覧を書けない: ${String(error)}`)
  }
}
