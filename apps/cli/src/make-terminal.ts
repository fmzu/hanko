import type { Terminal } from "@/types"

/**
 * 人が使っている端末を作る。標準入力と標準出力の両方が端末のときだけで、そうでなければ null
 * （AI のエージェントのように、端末を持たずにコマンドを流している場合）。
 */
export function makeTerminal(): Terminal | null {
  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    return null
  }

  return {
    write: (text: string) => {
      process.stdout.write(text)
    },
    ask: (question: string) => prompt(question),
  }
}
