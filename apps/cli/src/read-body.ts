import { readBodyFile } from "@/read-body-file"
import type { CliInput } from "@/types"

/**
 * `--body` か `--body-file` から本文を読む。どちらも無ければ空、両方あれば Error。
 * ファイルや標準入力の終わりの改行は除く（echo やエディタが足す改行を本文に残さないため）。
 */
export async function readBody(input: CliInput): Promise<string | Error> {
  if (input.options.body !== null && input.options.bodyFile !== null) {
    return new Error("--body と --body-file は片方だけ指定してください")
  }

  if (input.options.bodyFile !== null) {
    const text = await readBodyFile(input, input.options.bodyFile)

    return text instanceof Error ? text : text.replace(/[\r\n]+$/, "")
  }

  return input.options.body ?? ""
}
