import { expect, test } from "bun:test"
import { closePr } from "@hanko/core/pr/close-pr"
import { createPr } from "@hanko/core/pr/create-pr"
import { makeTempRepo } from "@hanko/core/test/make-temp-repo"
import { samplePrCreated } from "@hanko/core/test/sample-pr-created"
import { prListCommand } from "@/commands/pr-list-command"
import { makeInput } from "@/test/make-input"

test("PR を一覧にする。置き場が無いことは注意に出す", async () => {
  const cwd = await makeTempRepo()

  await createPr({ cwd, author: { name: "A", email: "a@example.com" }, payload: samplePrCreated() })

  const result = await prListCommand(makeInput({ cwd, positionals: [], options: { json: true } }))
  const output = JSON.parse(result.stdout)

  expect(output.prs.map((pr: { title: string }) => pr.title)).toEqual(["直す"])
  expect(output.warnings).toHaveLength(1)
})

test("PR が無ければそう出す。--all のときは --all の案内を出さない", async () => {
  const cwd = await makeTempRepo()

  expect((await prListCommand(makeInput({ cwd, positionals: [], options: {} }))).stdout).toBe(
    "開いている PR は無い（--all で閉じた・マージ済みも出す）\n",
  )
  expect(
    (await prListCommand(makeInput({ cwd, positionals: [], options: { all: true } }))).stdout,
  ).toBe("PR は無い\n")
})

test("閉じた PR は --all のときだけ出す", async () => {
  const cwd = await makeTempRepo()
  const author = { name: "A", email: "a@example.com" }
  const prId = String(await createPr({ cwd, author, payload: samplePrCreated() }))

  await closePr({ cwd, prId, author })

  const open = await prListCommand(makeInput({ cwd, positionals: [], options: {} }))
  const all = await prListCommand(makeInput({ cwd, positionals: [], options: { all: true } }))

  expect(open.stdout).toContain("開いている PR は無い")
  expect(all.stdout).toContain("[closed]")
})
