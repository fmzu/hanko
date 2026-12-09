import { expect, test } from "bun:test"
import { mkdtemp, readdir } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { writeCheckResult } from "#/check/write-check-result"
import { readCheckResult } from "#/check/read-check-result"
import { sampleCheckResult } from "#/test/sample-check-result"

test("書いた結果を読める。作業用のファイルは残らない", async () => {
  const dir = join(await mkdtemp(join(tmpdir(), "hanko-result-")), "a", "b")

  expect(await writeCheckResult(dir, sampleCheckResult())).toBe(true)
  expect(await readCheckResult(dir)).toEqual(sampleCheckResult())
  expect(await readdir(dir)).toEqual(["result.json"])
})
