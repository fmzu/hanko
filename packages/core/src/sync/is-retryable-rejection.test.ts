import { expect, test } from "bun:test"
import { isRetryableRejection } from "#/sync/is-retryable-rejection"

test("先を越されただけなら送り直せる", () => {
  expect(isRetryableRejection("[rejected] (fetch first)")).toBe(true)
  expect(isRetryableRejection("[rejected] (non-fast-forward)")).toBe(true)
})

test("フックで断られた・強制が要る場合は送り直せない", () => {
  expect(isRetryableRejection("[remote rejected] (pre-receive hook declined)")).toBe(false)
  expect(isRetryableRejection("[rejected] (needs force)")).toBe(false)
})

test("置き場で同じ ref を書きかえている最中でロックが取れなかったなら送り直せる", () => {
  expect(isRetryableRejection("[remote rejected] (failed to update ref)")).toBe(true)
  expect(isRetryableRejection("[remote rejected] (failed to lock)")).toBe(true)
})
