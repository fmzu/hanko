import { afterAll } from "bun:test"
import { mkdtempSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

// テストの前に読む（各パッケージの bunfig.toml の preload）。テストが作る一時フォルダ・一時のリポジトリを
// 1つのフォルダの下にまとめ、全部のテストが終わったら消す（消さないと、流すたびに PC の一時フォルダにたまる）。
// 子のプロセス（git や確認のコマンド）も同じ環境変数を受け継ぐので、その一時ファイルもここに入る。
const root = mkdtempSync(join(tmpdir(), "hanko-test-"))

process.env.TMPDIR = root
process.env.TEMP = root
process.env.TMP = root

afterAll(() => {
  try {
    rmSync(root, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
  } catch (error) {
    process.stderr.write(`テストの一時フォルダを消せなかった: ${root}: ${String(error)}\n`)
  }
})
