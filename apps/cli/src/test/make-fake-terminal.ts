import type { Terminal } from "@/types"

/**
 * テスト用に、人の答えをあらかじめ決めた端末を作る。答えを使い切ったあとの質問は、入力が終わった扱い（null）。
 * 書かれた文字は written に溜まり、聞かれた質問は asked に溜まる。
 */
export function makeFakeTerminal(answers: ReadonlyArray<string>): {
  terminal: Terminal
  written: Array<string>
  asked: Array<string>
} {
  const written: Array<string> = []
  const asked: Array<string> = []
  const remaining = [...answers]

  return {
    written,
    asked,
    terminal: {
      write: (text: string) => {
        written.push(text)
      },
      ask: (question: string) => {
        asked.push(question)

        return remaining.shift() ?? null
      },
    },
  }
}
