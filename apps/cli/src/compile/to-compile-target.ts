/** 実行ファイルを作れる行き先（Bun の --target の名前）と、作るファイルの名前 */
const targets = new Map([
  ["bun-darwin-arm64", "hanko-darwin-arm64"],
  ["bun-darwin-x64", "hanko-darwin-x64"],
  ["bun-windows-x64", "hanko-windows-x64.exe"],
  ["bun-linux-x64", "hanko-linux-x64"],
  ["bun-linux-arm64", "hanko-linux-arm64"],
])

/** 行き先の名前を確かめ、作るファイルの名前を返す。知らない行き先なら Error */
export function toCompileTarget(target: string): { target: string; fileName: string } | Error {
  const fileName = targets.get(target)

  if (fileName === undefined) {
    return new Error(`作れない行き先: ${target}（${[...targets.keys()].join("・")} のどれか）`)
  }

  return { target, fileName }
}
