import { expect, test } from "bun:test"
import { getResultDir } from "@hanko/core/check/get-result-dir"
import { writeCheckResult } from "@hanko/core/check/write-check-result"
import { createPr } from "@hanko/core/pr/create-pr"
import { sampleCheckResult } from "@hanko/core/test/sample-check-result"
import { makeTempRepo } from "@hanko/core/test/make-temp-repo"
import { samplePrCreated } from "@hanko/core/test/sample-pr-created"
import { prShowCommand } from "@/commands/pr-show-command"
import { makeInput } from "@/test/make-input"

test("短い ID で PR を1件出す", async () => {
  const cwd = await makeTempRepo()
  const prId = String(
    await createPr({
      cwd,
      author: { name: "A", email: "a@example.com" },
      payload: samplePrCreated(),
    }),
  )
  const result = await prShowCommand(
    makeInput({ cwd, positionals: [prId.slice(0, 5)], options: { json: true } }),
  )

  expect(JSON.parse(result.stdout).pr).toMatchObject({
    id: prId,
    title: "直す",
    sourceBranch: "feature",
  })
})

test("Issue の ID では PR を当てない", async () => {
  const cwd = await makeTempRepo()

  expect(
    (await prShowCommand(makeInput({ cwd, positionals: ["abcd"], options: {} }))).exitCode,
  ).toBe(1)
})

test("今の head に対する確認の結果も出す", async () => {
  const cwd = await makeTempRepo()
  const payload = samplePrCreated()
  const prId = String(
    await createPr({ cwd, author: { name: "A", email: "a@example.com" }, payload }),
  )
  const dir = String(await getResultDir({ cwd, prId, headSha: payload.headSha }))
  await writeCheckResult(dir, { ...sampleCheckResult(), prId, headSha: payload.headSha })

  const json = await prShowCommand(makeInput({ cwd, positionals: [prId], options: { json: true } }))
  const text = await prShowCommand(makeInput({ cwd, positionals: [prId], options: {} }))

  expect(JSON.parse(json.stdout).check).toMatchObject({ dir, result: { status: "passed" } })
  expect(text.stdout).toContain("--- 確認: passed")
})

test("確認をまだ流していなければ、そう出す", async () => {
  const cwd = await makeTempRepo()
  const prId = String(
    await createPr({
      cwd,
      author: { name: "A", email: "a@example.com" },
      payload: samplePrCreated(),
    }),
  )

  expect(
    (await prShowCommand(makeInput({ cwd, positionals: [prId], options: {} }))).stdout,
  ).toContain("--- 確認: まだ結果なし")
})
