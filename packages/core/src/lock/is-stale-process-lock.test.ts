import { hostname } from "node:os"
import { expect, test } from "bun:test"
import { isStaleProcessLock } from "#/lock/is-stale-process-lock"
import { findDeadPid } from "#/test/find-dead-pid"

const base = { purpose: "merge", startedAt: "2026-12-16T00:00:00.000Z" } as const

test("同じ PC で持ち主が居なければ古い。居れば古くない", async () => {
  const dead = await findDeadPid()

  expect(isStaleProcessLock({ ...base, pid: dead, hostname: hostname() })).toBe(true)
  expect(isStaleProcessLock({ ...base, pid: process.pid, hostname: hostname() })).toBe(false)
})

test("別の PC の鍵は、持ち主の pid が居なくても古いとみなさない", async () => {
  const dead = await findDeadPid()

  expect(isStaleProcessLock({ ...base, pid: dead, hostname: `${hostname()}-other` })).toBe(false)
})
