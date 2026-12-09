import { expect, test } from "bun:test"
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
