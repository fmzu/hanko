import { expect, test } from "bun:test"
import { mkdtemp, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { readCheckResult } from "#/check/read-check-result"

test("無い・JSON でない・形が違うときは null", async () => {
  const dir = await mkdtemp(join(tmpdir(), "hanko-result-"))

  expect(await readCheckResult(dir)).toBeNull()

  await writeFile(join(dir, "result.json"), "{")

  expect(await readCheckResult(dir)).toBeNull()

  await writeFile(join(dir, "result.json"), JSON.stringify({ status: "passed" }))

  expect(await readCheckResult(dir)).toBeNull()
})
