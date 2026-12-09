import { expect, test } from "bun:test"
import type { RepoLocks } from "#/lock/types"
import { withRepoLock } from "#/lock/with-repo-lock"

test("同じリポジトリは前が終わってから流し、前が失敗しても次は流す。別のリポジトリは待たない", async () => {
  const locks: RepoLocks = new Map()
  const order: Array<string> = []
  const slow = withRepoLock({ locks, repo: "/a" }, async () => {
    await Bun.sleep(30)
    order.push("a1")
    throw new Error("失敗")
  })
  const next = withRepoLock({ locks, repo: "/a" }, async () => {
    order.push("a2")
    return "a2"
  })
  const other = withRepoLock({ locks, repo: "/b" }, async () => {
    order.push("b")
    return "b"
  })

  expect(await other).toBe("b")
  await expect(slow).rejects.toThrow("失敗")
  expect(await next).toBe("a2")
  expect(order).toEqual(["b", "a1", "a2"])
})
