import { join } from "node:path"

type Props = {
  env: Record<string, string | undefined>
  platform: string
}

/**
 * 登録したリポジトリの一覧を置くファイル（利用者の設定フォルダの `hanko/repos.json`）。
 * Windows は `%APPDATA%`、ほかは `XDG_CONFIG_HOME`、無ければ `~/.config`。どれも分からなければ Error。
 */
export function getReposFile(props: Props): string | Error {
  const home = props.env.HOME ?? props.env.USERPROFILE ?? null
  const fallback = home === null ? null : join(home, ".config")
  const base =
    props.platform === "win32"
      ? (props.env.APPDATA ?? null)
      : (props.env.XDG_CONFIG_HOME ?? fallback)

  if (base === null || base === "") {
    return new Error("設定フォルダが分からない（HOME・XDG_CONFIG_HOME・APPDATA が無い）")
  }

  return join(base, "hanko", "repos.json")
}
