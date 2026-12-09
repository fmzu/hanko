import type { Pr } from "#/pr/types"

/**
 * マージのコミットのメッセージ。1行目に PR の短い ID と題、本文に PR の ID（git log からたどれるように）。
 * 題は他人が書いた文字なので、改行と制御文字を空白にする（偽の `hanko-pr:` や署名の行を履歴に残させないため）。
 */
export function toMergeMessage(pr: Pr): string {
  const title = pr.title.replace(/[\s\u0000-\u001f\u007f-\u009f]+/g, " ").trim()

  return `Merge PR ${pr.id.slice(0, 8)}: ${title}\n\nhanko-pr: ${pr.id}`
}
