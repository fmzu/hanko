import { stat } from "node:fs/promises"
import { resolve } from "node:path"
import type { CliInput } from "@/types"

/** 本文のファイルの大きさの上限。誤って大きなファイルや /dev/zero を渡して止まらなくならないように */
const maxBodyBytes = 1024 * 1024

/**
 * 本文をファイルから読む。`-` なら標準入力から読む（長い本文やコードを含む本文を、
 * シェルの引用符を気にせず AI が渡せるように）。パスは今いるフォルダから見た場所で、普通のファイルだけ読む。
 */
export async function readBodyFile(input: CliInput, path: string): Promise<string | Error> {
  if (path === "-") {
    return input.readStdin()
  }

  const fullPath = resolve(input.cwd, path)
  const fileStat = await stat(fullPath).catch((error: unknown) =>
    error instanceof Error ? error : new Error(String(error)),
  )

  if (fileStat instanceof Error || !fileStat.isFile() || fileStat.size > maxBodyBytes) {
    return new Error(`本文のファイルを読めない（1MB までの普通のファイルだけ）: ${path}`)
  }

  return Bun.file(fullPath)
    .text()
    .catch(
      (error: unknown) =>
        new Error(
          `本文のファイルを読めない: ${path}（${error instanceof Error ? error.message : String(error)}）`,
        ),
    )
}
