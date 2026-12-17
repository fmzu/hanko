import { expect, test } from "bun:test"
import { makeTaskRepo } from "@hanko/core/test/make-task-repo"
import { makeInput } from "@/test/make-input"
import { prepareTaskPr } from "@/prepare-task-pr"

async function prepare(options: Parameters<typeof makeInput>[0]["options"], issueId?: string) {
  const repo = await makeTaskRepo()
  const input = makeInput({ cwd: repo.task.directory, positionals: [], options })

  return prepareTaskPr(input, {
    remote: "origin",
    branch: repo.task.branch,
    issueId: issueId ?? repo.issueId,
    targetBranch: "main",
  })
}

test("題の既定は Issue の題。Issue と入れ先は結びついたものを使う", async () => {
  const request = await prepare({})

  expect(request instanceof Error ? null : request).toMatchObject({
    title: "直す",
    targetBranch: "main",
    sourceBranch: expect.stringMatching(/^task\//),
    issueId: expect.any(String),
  })
})

test("--title があればそれを使う", async () => {
  const request = await prepare({ title: "別の題", body: "本文" })

  expect(request instanceof Error ? null : request).toMatchObject({ title: "別の題", body: "本文" })
})

test("結びついた Issue が手元に無ければ Error", async () => {
  expect(await prepare({}, "f".repeat(32))).toBeInstanceOf(Error)
})
