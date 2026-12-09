import { expect, test } from "bun:test"
import { existsSync } from "node:fs"
import { dirname } from "node:path"
import { withTempIndex } from "#/git/with-temp-index"

test("index の置き場を渡し、終わったら片付ける", async () => {
  const seen: Array<string> = []
  const result = await withTempIndex(async (indexFile) => {
    seen.push(indexFile)
    await Bun.write(indexFile, "x")
    return "済み"
  })

  expect(result).toBe("済み")
  expect(existsSync(dirname(seen[0] ?? ""))).toBe(false)
})
