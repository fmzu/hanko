import type { ProcessLockPurpose } from "#/lock/types"

/** 鍵を持つ理由を、人に見せる言葉にする */
export function toProcessLockLabel(purpose: ProcessLockPurpose): string {
  return purpose === "merge" ? "マージ" : "見回り"
}
