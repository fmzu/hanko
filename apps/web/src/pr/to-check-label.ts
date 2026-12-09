import type { CheckResult } from "@hanko/core/check/types"

/** 確認の結果を、一覧に出す短い言葉にする（まだ流れていなければ「まだ」） */
export function toCheckLabel(check: CheckResult | null): string {
  const labels: Record<CheckResult["status"], string> = {
    running: "確認中",
    passed: "合格",
    failed: "不合格",
    error: "流せなかった",
    no_config: "設定なし",
    invalid_config: "設定の誤り",
  }

  return check === null ? "まだ" : labels[check.status]
}
