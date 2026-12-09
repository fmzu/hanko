import type { CheckResult } from "#/check/types"

/**
 * この head に確認を流す必要があるか。まだ結果が無い・running のまま残っている（前の serve が途中で止まった）・
 * error（流す前に止まった）、または流したときから入れ先の `.hanko/` の中身（設定と確認用スクリプト）が変わったなら流す
 * （確認が足された・直されたときに、前の結果のまま承認されないように）。入れ先のほかのファイルが動いただけなら流さない。
 */
export function needsCheck(result: CheckResult | null, configTree: string | null): boolean {
  if (result === null || result.status === "running" || result.status === "error") {
    return true
  }

  return result.configTree !== configTree
}
