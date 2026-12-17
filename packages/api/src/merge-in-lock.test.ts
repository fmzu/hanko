import { hostname } from "node:os"
import { rm } from "node:fs/promises"
import { expect, test } from "bun:test"
import { getPr } from "@hanko/core/pr/get-pr"
import { makeMergeRepo } from "@hanko/core/test/make-merge-repo"
import { writeProcessLockFile } from "@hanko/core/test/write-process-lock-file"
import { makeTempRepo } from "@hanko/core/test/make-temp-repo"
import { pickPr } from "@hanko/core/test/pick-pr"
import { serveRepo } from "@hanko/core/serve/serve-repo"
import { mergeInLock } from "#/merge-in-lock"
import { addMergeJob } from "#/test/add-merge-job"
import { makeApiContext } from "#/test/make-api-context"
import type { MergeJob } from "#/types"

const author = { name: "A", email: "a@example.com" }

test("マージして結果を返し、1件決まるたびに進み具合へ足す", async () => {
  const repo = await makeMergeRepo({
    testScript: "process.exit(0)",
    mainFiles: {},
    branches: { a: { "a.txt": "a" } },
  })
  const context = await makeApiContext([repo.cwd])
  const prId = pickPr(repo.prs, "a").id
  const job = addMergeJob(context.jobs, repo.cwd, [prId])
  const report = await mergeInLock({ context, job, author })

  expect(report).toMatchObject({ outcomes: [{ prId, status: "merged" }] })
  expect(context.jobs.get(job.id)?.outcomes).toMatchObject([{ prId, status: "merged" }])
  expect(await getPr({ cwd: repo.cwd, prId })).toMatchObject({ state: "merged" })
})

test("同じリポジトリの前の処理が終わるまで、マージを始めない", async () => {
  const repo = await makeMergeRepo({
    testScript: "process.exit(0)",
    mainFiles: {},
    branches: { a: { "a.txt": "a" } },
  })
  const context = await makeApiContext([repo.cwd])
  const job = addMergeJob(context.jobs, repo.cwd, [pickPr(repo.prs, "a").id])
  const outcomesWhenPreviousEnded: Array<number> = []
  const previous = Bun.sleep(1000).then(() => {
    outcomesWhenPreviousEnded.push(context.jobs.get(job.id)?.outcomes.length ?? -1)
  })

  context.locks.set(repo.cwd, previous)

  await mergeInLock({ context, job, author })

  expect(outcomesWhenPreviousEnded).toEqual([0])
  expect(context.jobs.get(job.id)?.outcomes).toHaveLength(1)
})

/** テスト用に、進み具合を読もうとすると投げる入れ物（進み具合へ足す途中の思わぬ例外を起こす） */
class BrokenJobs extends Map<string, MergeJob> {
  override get(): MergeJob | undefined {
    throw new Error("読めない")
  }
}

test("思わぬ例外で止まったら Error にする", async () => {
  const cwd = await makeTempRepo()
  const context = { ...(await makeApiContext([])), jobs: new BrokenJobs() }
  const job = addMergeJob(context.jobs, cwd, ["a".repeat(32)])
  const report = await mergeInLock({ context, job, author })

  expect(report).toBeInstanceOf(Error)
  expect(String(report)).toContain("マージの途中で止まった: Error: 読めない")
})

test("別のプロセスが鍵を持っている間は待ち（同じ serve の見回りは止めない）、空いたらマージする", async () => {
  const repo = await makeMergeRepo({
    testScript: "process.exit(0)",
    mainFiles: {},
    branches: { a: { "a.txt": "a" } },
  })
  const context = await makeApiContext([repo.cwd])
  const job = addMergeJob(context.jobs, repo.cwd, [pickPr(repo.prs, "a").id])
  const path = await writeProcessLockFile(repo.cwd, {
    pid: process.pid,
    hostname: hostname(),
    purpose: "patrol",
    startedAt: "2026-12-16T00:00:00.000Z",
  })
  const merging = mergeInLock({ context, job, author })

  await Bun.sleep(1500)

  expect(context.jobs.get(job.id)?.outcomes).toHaveLength(0)
  expect(await serveRepo({ locks: context.locks, repo: repo.cwd })).toBeInstanceOf(Error)

  await rm(path)

  expect(await merging).toMatchObject({ outcomes: [{ status: "merged" }] })
})
