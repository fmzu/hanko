/** 道具が作る lock ファイルの名前。中身を人が読むことはまず無い */
const lockFileNames: ReadonlySet<string> = new Set([
  "bun.lock",
  "bun.lockb",
  "package-lock.json",
  "npm-shrinkwrap.json",
  "yarn.lock",
  "pnpm-lock.yaml",
  "deno.lock",
  "Cargo.lock",
  "go.sum",
  "poetry.lock",
  "uv.lock",
  "Gemfile.lock",
  "composer.lock",
])

/** パスが lock ファイルか（フォルダの中にあっても名前で決める） */
export function isLockFile(path: string): boolean {
  const name = path.split("/").at(-1) ?? path

  return lockFileNames.has(name)
}
