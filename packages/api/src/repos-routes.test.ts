import { expect, test } from "bun:test"
import { mkdtemp } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { makeTempRepo } from "@hanko/core/test/make-temp-repo"
import { createApp } from "#/create-app"
import { makeApiContext } from "#/test/make-api-context"
import { makeTestClient } from "#/test/make-test-client"

test("リポジトリを足して一覧に出し、git のリポジトリでなければ 400", async () => {
  const client = makeTestClient(createApp(await makeApiContext([])))
  const added = await client.api.repos.$post({ json: { path: await makeTempRepo() } })
  const listed = await (await client.api.repos.$get()).json()
  const plain = await mkdtemp(join(tmpdir(), "hanko-plain-"))

  expect(added.status).toBe(200)
  expect("repos" in listed ? listed.repos : null).toHaveLength(1)
  expect((await client.api.repos.$post({ json: { path: plain } })).status).toBe(400)
})

test("同時に足しても、どちらも残る", async () => {
  const client = makeTestClient(createApp(await makeApiContext([])))
  const paths = await Promise.all([makeTempRepo(), makeTempRepo(), makeTempRepo()])

  await Promise.all(paths.map((path) => client.api.repos.$post({ json: { path } })))

  const listed = await (await client.api.repos.$get()).json()

  expect("repos" in listed ? listed.repos : null).toHaveLength(3)
})
