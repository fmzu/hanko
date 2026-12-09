import { expect, test } from "bun:test"
import { join } from "node:path"
import { createIssue } from "@hanko/core/issue/create-issue"
import { gitText } from "@hanko/core/git/git-text"
import { sendAndReport } from "@/send-and-report"
import { makeInput } from "@/test/make-input"
import { makeSyncedClones } from "@/test/make-synced-clones"

const author = { name: "A", email: "a@example.com" }
const view = { data: { id: "x" }, text: "作った", warnings: [] }

test("送れたら sent: true", async () => {
  const clones = await makeSyncedClones()

  await createIssue({ cwd: clones.alice, author, title: "題", body: "" })

  const result = await sendAndReport(
    makeInput({ cwd: clones.alice, positionals: [], options: { json: true } }),
    view,
  )

  expect(JSON.parse(result.stdout)).toEqual({ ok: true, id: "x", sent: true, warnings: [] })
})

test("送れなくても終了コードは 0 で、未送信と知らせる", async () => {
  const clones = await makeSyncedClones()

  await createIssue({ cwd: clones.alice, author, title: "題", body: "" })
  await gitText({
    cwd: clones.alice,
    args: ["remote", "set-url", "origin", join(clones.remotePath, "missing")],
    input: null,
  })

  const result = await sendAndReport(
    makeInput({ cwd: clones.alice, positionals: [], options: {} }),
    view,
  )

  expect(result.exitCode).toBe(0)
  expect(result.stdout).toBe("作った（未送信）\n")
  expect(result.stderr).toStartWith("注意: 未送信")
})
