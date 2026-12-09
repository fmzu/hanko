import { z } from "zod"

/**
 * 実行するコマンド。シェルを通さず、引数の配列で渡す（OS ごとのシェルの違いで動きが変わらないように）。
 * パイプなどシェルの書き方を使いたいときは `["sh", "-c", "..."]` のように自分でシェルを呼ぶ。
 */
const commandSchema = z.array(z.string()).min(1)

/** 確認1つ。test は合わせたあとにも流し直す、review は AI レビューなど */
const checkSchema = z.object({
  name: z.string().min(1).max(100),
  kind: z.enum(["test", "review"]),
  command: commandSchema,
  timeoutSeconds: z.number().int().min(1).max(86400).default(1800),
})

/**
 * `.hanko/checks.json` の形。入れ先のブランチにあるものだけを使う（PR の側の設定は読まない）。
 * setup は一時 worktree に依存パッケージを入れるためのコマンド（例 `["bun", "install"]`）。
 */
export const checkConfigSchema = z.object({
  setup: z.array(commandSchema).default([]),
  checks: z.array(checkSchema).min(1),
})
