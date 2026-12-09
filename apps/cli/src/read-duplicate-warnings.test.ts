import { expect, test } from "bun:test"
import { closePr } from "@hanko/core/pr/close-pr"
import { createPr } from "@hanko/core/pr/create-pr"
import { makeTempRepo } from "@hanko/core/test/make-temp-repo"
import { samplePrCreated } from "@hanko/core/test/sample-pr-created"
import { readDuplicateWarnings } from "@/read-duplicate-warnings"

const author = { name: "A", email: "a@example.com" }

test("同じ元 → 入れ先で開いている PR があれば知らせ、閉じたものは数えない", async () => {
  const cwd = await makeTempRepo()
  const props = { cwd, sourceBranch: "feature", targetBranch: "main" }

  expect(await readDuplicateWarnings(props)).toEqual([])

  const closedId = String(await createPr({ cwd, author, payload: samplePrCreated() }))

  await closePr({ cwd, prId: closedId, author })

  expect(await readDuplicateWarnings(props)).toEqual([])

  const openId = String(await createPr({ cwd, author, payload: samplePrCreated() }))
  const warnings = await readDuplicateWarnings(props)

  expect(warnings).toHaveLength(1)
  expect(warnings[0]).toContain(openId)
})

test("一覧を読めなければ何も出さない", async () => {
  expect(
    await readDuplicateWarnings({ cwd: "/", sourceBranch: "feature", targetBranch: "main" }),
  ).toEqual([])
})
