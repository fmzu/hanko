import { sendAfterWrite } from "@hanko/core/sync/send-after-write"
import { toSuccess } from "@/output/to-success"
import type { CliInput, CliResult, CommandView } from "@/types"

/**
 * 書いたあとに置き場へ送り、結果を作る。送れなくても書いた記録は手元に残るので成功のまま
 * （終了コード 0）にし、`sent: false` と注意で「未送信」を知らせる。
 */
export async function sendAndReport(input: CliInput, view: CommandView): Promise<CliResult> {
  const failure = await sendAfterWrite(input.cwd)

  if (failure === null) {
    return toSuccess(input.options, {
      data: { ...view.data, sent: true },
      text: view.text,
      warnings: view.warnings,
    })
  }

  const warnings = [
    ...view.warnings,
    `未送信（手元には残っていて、次に書いたときにまとめて送る）: ${failure}`,
  ]

  return toSuccess(input.options, {
    data: { ...view.data, sent: false },
    text: `${view.text}（未送信）`,
    warnings,
  })
}
