import { expect, test } from "bun:test"
import { writeFile } from "node:fs/promises"
import { getCommit } from "#/git/get-commit"
import { gitText } from "#/git/git-text"
import { addTaskWorktree } from "#/task/add-task-worktree"
import { planTaskWorktree } from "#/task/plan-task-worktree"
import { makeTempRepo } from "#/test/make-temp-repo"

async function makePlan() {
  const cwd = await makeTempRepo()

  await gitText({ cwd, args: ["commit", "--quiet", "--allow-empty", "-m", "a"], input: null })

  const base = String(await getCommit({ cwd, revision: "HEAD" }))
  const place = await planTaskWorktree({ cwd, shortId: "ab12cd3" })

  if (place instanceof Error) {
    throw place
  }

  return { cwd, base, place }
}

test("ブランチを worktree に出す", async () => {
  const plan = await makePlan()

  expect(await addTaskWorktree(plan)).toBe(true)
  expect(await getCommit({ cwd: plan.place.directory, revision: "HEAD" })).toBe(plan.base)
})

test("worktree を作れなければ、作りかけのブランチを残さず Error", async () => {
  const plan = await makePlan()

  await writeFile(`${plan.cwd}.worktrees`, "邪魔")

  expect(await addTaskWorktree(plan)).toBeInstanceOf(Error)
  expect(
    await getCommit({ cwd: plan.cwd, revision: `refs/heads/${plan.place.branch}` }),
  ).toBeInstanceOf(Error)
})

test("前からあったブランチは、失敗しても消さない", async () => {
  const plan = await makePlan()

  await gitText({ cwd: plan.cwd, args: ["branch", plan.place.branch], input: null })

  expect(await addTaskWorktree(plan)).toBeInstanceOf(Error)
  expect(await getCommit({ cwd: plan.cwd, revision: `refs/heads/${plan.place.branch}` })).toBe(
    plan.base,
  )
})
