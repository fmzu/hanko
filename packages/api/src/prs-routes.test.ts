import { expect, test } from "bun:test"
import { readPrCheck } from "@hanko/core/check/read-pr-check"
import { makeMergeRepo } from "@hanko/core/test/make-merge-repo"
import { pickPr } from "@hanko/core/test/pick-pr"
import { createApp } from "#/create-app"
import { makeApiContext } from "#/test/make-api-context"
import { makeTestClient } from "#/test/make-test-client"

test("登録したリポジトリの PR の一覧・詳細・差分・ログを返し、登録していなければ 400", async () => {
  const repo = await makeMergeRepo({
    testScript: "console.log('ログ')",
    mainFiles: {},
    branches: { a: { "a.txt": "a\n" } },
  })
  const prs = makeTestClient(createApp(await makeApiContext([repo.cwd]))).api.prs
  const pr = pickPr(repo.prs, "a")
  const query = { repo: repo.cwd, id: pr.id }
  const check = await readPrCheck({ cwd: repo.cwd, prId: pr.id, headSha: pr.headSha })
  const log = String(check instanceof Error ? null : check.result?.runs[0]?.logFile)
  const listed = await (await prs.$get({ query: { repo: repo.cwd, all: "0" } })).json()
  const detail = await (await prs.detail.$get({ query })).json()
  const diff = await (await prs.diff.$get({ query })).json()
  const logged = await (await prs.log.$get({ query: { ...query, head: pr.headSha, log } })).json()

  expect("prs" in listed ? listed.prs : null).toHaveLength(1)
  expect("files" in detail ? detail.files : null).toEqual(["a.txt"])
  expect("diff" in diff ? diff.diff : null).toContain("+a")
  expect("log" in logged ? logged.log : null).toContain("ログ")
  expect((await prs.$get({ query: { repo: "/etc", all: "0" } })).status).toBe(400)
})
