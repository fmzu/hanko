import { expect, test } from "bun:test"
import { access, rm, writeFile } from "node:fs/promises"
import { join } from "node:path"
import { getCommit } from "#/git/get-commit"
import { recordMerge } from "#/pr/record-merge"
import { makeTaskRepo } from "#/test/make-task-repo"
import { openTaskPr } from "#/test/open-task-pr"
import { serveOnce } from "#/serve/serve-once"
import { cloneTemp } from "#/test/clone-temp"
import { makeCheckedRepo } from "#/test/make-checked-repo"
import { getPr } from "#/pr/get-pr"

test("別の PC で出された PR を受け取って確認を流す。2回目は流し直さない", async () => {
  const repo = await makeCheckedRepo({ "ok.txt": "ok" })
  const server = await cloneTemp(repo.remotePath, "serve@example.com")
  const author = { name: "serve", email: "serve@example.com" }
  const first = await serveOnce({ cwd: server, remote: "origin", author })
  const second = await serveOnce({ cwd: server, remote: "origin", author })

  expect(
    first instanceof Error
      ? null
      : first.prs.map((pr) => [pr.prId, pr.ranCheck, pr.result?.status]),
  ).toEqual([[repo.pr.id, true, "passed"]])
  expect(second instanceof Error ? null : second.prs.map((pr) => pr.ranCheck)).toEqual([false])
  expect(first instanceof Error ? null : first.warnings).toEqual([])
  expect(await getPr({ cwd: server, prId: repo.pr.id })).toMatchObject({ headSha: repo.pr.headSha })
})

test("マージ済みの task の worktree を片付け、書きかけがあれば残して注意に出す", async () => {
  const repo = await makeTaskRepo()
  const prId = await openTaskPr(repo)
  const author = { name: "serve", email: "serve@example.com" }
  const targetSha = String(await getCommit({ cwd: repo.cwd, revision: "refs/heads/main" }))

  await recordMerge({ cwd: repo.cwd, prId, author, targetSha, outside: false })
  await writeFile(join(repo.task.directory, "wip.txt"), "wip")

  const kept = await serveOnce({ cwd: repo.cwd, remote: "origin", author })

  expect(kept instanceof Error ? null : kept.warnings.join("\n")).toContain("書きかけがある")

  await rm(join(repo.task.directory, "wip.txt"))

  const cleaned = await serveOnce({ cwd: repo.cwd, remote: "origin", author })

  expect(cleaned instanceof Error ? null : cleaned.warnings).toEqual([])
  expect(access(repo.task.directory)).rejects.toThrow()
})
