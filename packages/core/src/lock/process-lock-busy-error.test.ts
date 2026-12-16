import { expect, test } from "bun:test"
import { ProcessLockBusyError } from "#/lock/process-lock-busy-error"
import { toProcessLockLabel } from "#/lock/to-process-lock-label"

test("持ち主の目的を、人に見せる言葉にする", () => {
  expect(toProcessLockLabel("merge")).toBe("マージ")
  expect(toProcessLockLabel("patrol")).toBe("見回り")
})

test("理由に持ち主の目的が入る。持ち主が分からなくても作れる", () => {
  const holder = { pid: 1, hostname: "h", purpose: "patrol", startedAt: "t" } as const

  expect(new ProcessLockBusyError(holder).message).toBe("ほかで見回り中")
  expect(new ProcessLockBusyError(null).holder).toBeNull()
})
