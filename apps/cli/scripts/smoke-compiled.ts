// 作った実行ファイルを本当に動かして確かめる（CI で、その OS の実行ファイルに使う）。
// 一時のリポジトリで serve を起こし、埋め込んだ画面・その中のファイル・API が返るかを見る。
// 使い方: bun apps/cli/scripts/smoke-compiled.ts <実行ファイル>
import { mkdtemp, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { waitForPage } from "@/compile/wait-for-page"
import { findFreePort } from "@/test/find-free-port"

const executable = resolve(String(process.argv[2]))
const port = await findFreePort()
const origin = `http://127.0.0.1:${port}`
const work = await mkdtemp(join(tmpdir(), "hanko-smoke-"))
const repo = join(work, "repo")

await Bun.spawn(["git", "init", "--quiet", repo]).exited

const server = Bun.spawn([executable, "serve", "--port", String(port)], {
  cwd: repo,
  env: { ...process.env, XDG_CONFIG_HOME: work, APPDATA: work },
  stdout: "inherit",
  stderr: "inherit",
})
const failures: Array<string> = []

try {
  const page = await waitForPage(`${origin}/`)

  if (page === null || !page.includes('<div id="root">')) {
    failures.push(`画面が返らない: ${page}`)
  }

  const assetPaths = page?.match(/\/assets\/[^"]+\.(?:js|css)/g) ?? []

  if (assetPaths.length === 0) {
    failures.push("画面が読むファイルが見つからない")
  }

  for (const assetPath of assetPaths) {
    const asset = await fetch(`${origin}${assetPath}`)

    if (asset.status !== 200 || (await asset.arrayBuffer()).byteLength === 0) {
      failures.push(`画面のファイルが返らない: ${assetPath}（${asset.status}）`)
    }
  }

  const repos = await fetch(`${origin}/api/repos`)
  const reposText = await repos.text()

  if (repos.status !== 200 || !reposText.includes("repo")) {
    failures.push(`API が返らない: ${repos.status} ${reposText}`)
  }
} finally {
  server.kill()
  await server.exited
  await rm(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
}

if (failures.length > 0) {
  throw new Error(failures.join("\n"))
}

console.log(`実行ファイルが動いた: ${executable}`)
