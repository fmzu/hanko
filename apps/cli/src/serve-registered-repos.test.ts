import { expect, test } from "bun:test"
import { basename } from "node:path"
import { makeApiContext } from "@hanko/api/test/make-api-context"
import { makeCheckedRepo } from "@hanko/core/test/make-checked-repo"
import { cloneTemp } from "@hanko/core/test/clone-temp"
import { serveRegisteredRepos } from "@/serve-registered-repos"

test("登録した全部のリポジトリを見回り、行の頭にフォルダの名前を付ける。無いリポジトリでも、ほかは見回る", async () => {
  const repo = await makeCheckedRepo({ "ok.txt": "ok" })
  const server = await cloneTemp(repo.remotePath, "serve@example.com")
  const lines = await serveRegisteredRepos(await makeApiContext(["/no/such/repo", server]))

  expect(lines[0]).toStartWith("[repo] エラー:")
  expect(lines).toContain(
    `[${basename(server)}] PR ${repo.pr.id.slice(0, 7)}  head ${repo.pr.headSha.slice(0, 7)}  確認: passed`,
  )
})

test("登録の一覧が読めなければ、その理由の1行", async () => {
  const context = await makeApiContext([])

  await Bun.write(context.reposFile, "{")

  expect(await serveRegisteredRepos(context)).toEqual([
    `エラー: 登録したリポジトリの一覧が読めない: ${context.reposFile}`,
  ])
})
