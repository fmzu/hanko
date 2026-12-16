import { expect, test } from "bun:test"
import { parseProcessLockHolder } from "#/lock/parse-process-lock-holder"

const holder = { pid: 1, hostname: "h", purpose: "patrol", startedAt: "t" } as const

test("持ち主の情報を読む", () => {
  expect(parseProcessLockHolder(JSON.stringify(holder))).toEqual(holder)
})

test("無い・空・壊れている・形が違うときは null", () => {
  expect(parseProcessLockHolder(null)).toBeNull()
  expect(parseProcessLockHolder("")).toBeNull()
  expect(parseProcessLockHolder("{")).toBeNull()
  expect(parseProcessLockHolder(JSON.stringify({ ...holder, purpose: "x" }))).toBeNull()
})
