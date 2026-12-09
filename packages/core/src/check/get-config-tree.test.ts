import { expect, test } from "bun:test"
import { getConfigTree } from "#/check/get-config-tree"
import { commitFiles } from "#/test/commit-files"
import { makeTempRepo } from "#/test/make-temp-repo"

test(".hanko が無ければ null、あれば中身で決まる ID、中身（スクリプトを含む）が変われば別の ID", async () => {
  const cwd = await makeTempRepo()
  const empty = await commitFiles(cwd, { "a.txt": "a" })
  const first = await commitFiles(cwd, { ".hanko/checks.json": "{}" })
  const same = await commitFiles(cwd, { "b.txt": "b" })
  const changed = await commitFiles(cwd, { ".hanko/review.sh": "exit 1" })

  expect(await getConfigTree({ cwd, targetSha: empty })).toBeNull()

  const blob = await getConfigTree({ cwd, targetSha: first })

  expect(blob).toMatch(/^[0-9a-f]{40}$/)
  expect(await getConfigTree({ cwd, targetSha: same })).toBe(blob)
  expect(await getConfigTree({ cwd, targetSha: changed })).not.toBe(blob)
})
