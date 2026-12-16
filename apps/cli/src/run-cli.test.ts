import { expect, test } from "bun:test"
import { mkdtemp } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { makeBranchRepo } from "@hanko/core/test/make-branch-repo"
import { cloneTemp } from "@hanko/core/test/clone-temp"
import { runCli } from "@/run-cli"
import { makeSyncedClones } from "@/test/make-synced-clones"

const readStdin = async () => ""
const writeLog = () => {}
const loadWebFiles = async () => new Map<string, string>()

test("AI が CLI だけで Issue を立て、別の PC の AI がコメントして閉じられる", async () => {
  const clones = await makeSyncedClones()
  const created = await runCli({
    cwd: clones.alice,
    argv: ["issue", "create", "--title", "題", "--json"],
    readStdin,
    writeLog,
    loadWebFiles,
    terminal: null,
    version: null,
  })
  const shortId = JSON.parse(created.stdout).shortId

  await runCli({
    cwd: clones.bob,
    argv: ["issue", "comment", shortId, "--body", "見ます"],
    readStdin,
    writeLog,
    loadWebFiles,
    terminal: null,
    version: null,
  })
  await runCli({
    cwd: clones.bob,
    argv: ["issue", "close", shortId],
    readStdin,
    writeLog,
    loadWebFiles,
    terminal: null,
    version: null,
  })

  const shown = await runCli({
    cwd: clones.alice,
    argv: ["issue", "show", shortId, "--json"],
    readStdin,
    writeLog,
    loadWebFiles,
    terminal: null,
    version: null,
  })

  expect(JSON.parse(shown.stdout).issue).toMatchObject({
    title: "題",
    isClosed: true,
    comments: [{ body: "見ます" }],
  })
})

test("--help は使い方を出して 0、知らないコマンドは 1", async () => {
  expect(
    (
      await runCli({
        cwd: ".",
        argv: ["--help"],
        readStdin,
        writeLog,
        loadWebFiles,
        terminal: null,
        version: null,
      })
    ).exitCode,
  ).toBe(0)
  expect(
    (
      await runCli({
        cwd: ".",
        argv: ["issue", "foo"],
        readStdin,
        writeLog,
        loadWebFiles,
        terminal: null,
        version: null,
      })
    ).exitCode,
  ).toBe(1)
})

test("知らない指定は、--json なら JSON で失敗を返す", async () => {
  const result = await runCli({
    cwd: ".",
    argv: ["issue", "list", "--bogus", "--json"],
    readStdin,
    writeLog,
    loadWebFiles,
    terminal: null,
    version: null,
  })

  expect(JSON.parse(result.stdout)).toMatchObject({ ok: false })
})

test("使わない指定は黙って捨てず、失敗にする", async () => {
  const result = await runCli({
    cwd: ".",
    argv: ["issue", "close", "abcd", "--body", "重複のため"],
    readStdin,
    writeLog,
    loadWebFiles,
    terminal: null,
    version: null,
  })

  expect(result.exitCode).toBe(1)
  expect(result.stderr).toContain("--body")
})

test("コマンドを打たなければ使い方を出して 1", async () => {
  const result = await runCli({
    cwd: ".",
    argv: [],
    readStdin,
    writeLog,
    loadWebFiles,
    terminal: null,
    version: null,
  })

  expect(result.exitCode).toBe(1)
  expect(result.stderr).toStartWith("使い方")
})

test("AI が CLI だけで PR を出し、別の PC の AI がレビューを書ける", async () => {
  const repo = await makeBranchRepo()
  const reviewer = await cloneTemp(repo.remotePath, "reviewer@example.com")
  const created = await runCli({
    cwd: repo.cwd,
    argv: ["pr", "create", "--title", "直す", "--json"],
    readStdin,
    writeLog,
    loadWebFiles,
    terminal: null,
    version: null,
  })
  const shortId = JSON.parse(created.stdout).shortId

  await runCli({
    cwd: reviewer,
    argv: ["review", "add", shortId, "--verdict", "approve", "--body", "良い"],
    readStdin,
    writeLog,
    loadWebFiles,
    terminal: null,
    version: null,
  })

  const shown = await runCli({
    cwd: repo.cwd,
    argv: ["pr", "show", shortId, "--json"],
    readStdin,
    writeLog,
    loadWebFiles,
    terminal: null,
    version: null,
  })

  expect(JSON.parse(shown.stdout).pr).toMatchObject({
    title: "直す",
    sourceBranch: "feature",
    targetBranch: "main",
    reviews: [{ verdict: "approve", body: "良い" }],
  })
})

test("--version は作ったときのコミットを出す。ソースからならそう言う", async () => {
  const built = await runCli({
    cwd: ".",
    argv: ["--version"],
    readStdin,
    writeLog,
    loadWebFiles,
    terminal: null,
    version: "abc1234",
  })
  const source = await runCli({
    cwd: ".",
    argv: ["-v", "--json"],
    readStdin,
    writeLog,
    loadWebFiles,
    terminal: null,
    version: null,
  })

  expect(built).toEqual({ exitCode: 0, stdout: "hanko abc1234\n", stderr: "" })
  expect(JSON.parse(source.stdout)).toMatchObject({ ok: true, version: null })
})

test("リポジトリの外では、git の生のエラーではなく、どこで動かすかを伝える", async () => {
  const outside = await mkdtemp(join(tmpdir(), "hanko-outside-"))
  const listed = await runCli({
    cwd: outside,
    argv: ["pr", "list"],
    readStdin,
    writeLog,
    loadWebFiles,
    terminal: null,
    version: null,
  })

  expect(listed.exitCode).toBe(1)
  expect(listed.stderr).toContain("git のリポジトリの中で動かしてください")
})
