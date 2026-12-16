import { expect, test } from "bun:test"
import { openTaskPr } from "@hanko/core/test/open-task-pr"
import { makeTaskRepo } from "@hanko/core/test/make-task-repo"
import { readTaskPr } from "@/read-task-pr"

test("開いている PR が無ければ pr は null", async () => {
  const repo = await makeTaskRepo()
  const state = await readTaskPr({
    cwd: repo.task.directory,
    branch: repo.task.branch,
    targetBranch: "main",
  })

  expect(state instanceof Error ? null : state.pr).toBeNull()
  expect(state instanceof Error ? null : state.remote).toBe("origin")
})

test("開いている PR があれば返す", async () => {
  const repo = await makeTaskRepo()
  const prId = await openTaskPr(repo)
  const state = await readTaskPr({
    cwd: repo.task.directory,
    branch: repo.task.branch,
    targetBranch: "main",
  })

  expect(state instanceof Error ? null : state.pr?.id).toBe(prId)
})
