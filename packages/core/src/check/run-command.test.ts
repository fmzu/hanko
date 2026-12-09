import { expect, test } from "bun:test"
import { mkdtemp } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { runCommand } from "#/check/run-command"
import { waitProcessEnd } from "#/test/wait-process-end"

const bun = process.execPath

/** テスト用に、一時フォルダとログの場所を作る */
async function makeLogPlace(): Promise<{ cwd: string; logPath: string }> {
  const cwd = await mkdtemp(join(tmpdir(), "hanko-run-"))

  return { cwd, logPath: join(cwd, "run.log") }
}

test("終了コードを返し、出力をログに書く。環境変数を渡す", async () => {
  const place = await makeLogPlace()
  const outcome = await runCommand({
    ...place,
    command: [
      bun,
      "-e",
      "console.log(process.env.HANKO_PR_ID); console.error('err'); process.exit(3)",
    ],
    timeoutMs: 10000,
    env: { HANKO_PR_ID: "pr1" },
  })
  const log = await Bun.file(place.logPath).text()

  expect(outcome).toMatchObject({ exitCode: 3, timedOut: false })
  expect(log).toContain("pr1")
  expect(log).toContain("err")
})

test("時間切れなら止めて timedOut", async () => {
  const place = await makeLogPlace()
  const outcome = await runCommand({
    ...place,
    command: [bun, "-e", "setTimeout(() => {}, 60000)"],
    timeoutMs: 200,
    env: {},
  })

  expect(outcome).toMatchObject({ exitCode: null, timedOut: true })
})

test("起動できないコマンドは exitCode が null で、理由をログに書く", async () => {
  const place = await makeLogPlace()
  const outcome = await runCommand({
    ...place,
    command: ["hanko-no-such-command"],
    timeoutMs: 1000,
    env: {},
  })

  expect(outcome).toMatchObject({ exitCode: null, timedOut: false })
  expect(await Bun.file(place.logPath).text()).toContain("起動できない")
})

const onLinux = process.platform === "linux"

/** 孫のプロセス（バックグラウンドの sleep）の pid をファイルに書いてから進むコマンド */
function withGrandchild(place: { cwd: string }, rest: string): Array<string> {
  return ["sh", "-c", `sleep 30 & echo $! > ${join(place.cwd, "pid")}; ${rest}`]
}

test.skipIf(!onLinux)("時間切れのとき、孫のプロセスまで止める", async () => {
  const place = await makeLogPlace()
  const outcome = await runCommand({
    ...place,
    command: withGrandchild(place, "wait"),
    timeoutMs: 300,
    env: {},
  })
  const pid = Number(await Bun.file(join(place.cwd, "pid")).text())

  expect(outcome.timedOut).toBe(true)
  expect(await waitProcessEnd(pid, 2000)).toBe(true)
})

test.skipIf(!onLinux)("終わったあと裏に残った孫も止める", async () => {
  const place = await makeLogPlace()
  const outcome = await runCommand({
    ...place,
    command: withGrandchild(place, "exit 0"),
    timeoutMs: 10000,
    env: {},
  })
  const pid = Number(await Bun.file(join(place.cwd, "pid")).text())

  expect(outcome).toMatchObject({ exitCode: 0, timedOut: false })
  expect(await waitProcessEnd(pid, 2000)).toBe(true)
})

test("終わったら serve の終了時の後始末を外す", async () => {
  const place = await makeLogPlace()
  const before = process.listenerCount("exit")

  await runCommand({ ...place, command: [bun, "-e", ""], timeoutMs: 10000, env: {} })

  expect(process.listenerCount("exit")).toBe(before)
})
