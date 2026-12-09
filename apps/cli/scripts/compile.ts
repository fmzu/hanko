// 画面を組み立て、中に埋め込んだ hanko の実行ファイルを dist/ に作る。
// 使い方: bun run compile [行き先…]（行き先を省くと macOS（arm64）と Windows（x64））
import { mkdir } from "node:fs/promises"
import { join, resolve } from "node:path"
import { gitText } from "@hanko/core/git/git-text"
import { runStep } from "@/compile/run-step"
import { toCompileTarget } from "@/compile/to-compile-target"
import { toEmbedEntry } from "@/compile/to-embed-entry"
import { scanWebFiles } from "@/scan-web-files"

const root = resolve(import.meta.dir, "..", "..", "..")
const webDist = join(root, "apps", "web", "dist")
const entryFile = join(root, "apps", "cli", "build", "entry.ts")
const requested = process.argv.slice(2)
const targetNames = requested.length === 0 ? ["bun-darwin-arm64", "bun-windows-x64"] : requested
const compileTargets = []

for (const targetName of targetNames) {
  const compileTarget = toCompileTarget(targetName)

  if (compileTarget instanceof Error) {
    throw compileTarget
  }

  compileTargets.push(compileTarget)
}

const built = await runStep({ cwd: root, command: [process.execPath, "run", "build"] })

if (built instanceof Error) {
  throw built
}

const webFiles = await scanWebFiles(webDist)

if (webFiles.size === 0) {
  throw new Error(`画面を組み立てられていない: ${webDist}`)
}

await mkdir(join(root, "dist"), { recursive: true })
// 版は作ったときのコミット（手元の変更があれば -dirty が付く）。git の外で作ったときは「不明」
const described = await gitText({
  cwd: root,
  args: ["describe", "--always", "--dirty"],
  input: null,
})
const version = described instanceof Error ? "不明" : described

await Bun.write(entryFile, toEmbedEntry([...webFiles.keys()], "../../web/dist", version))

for (const compileTarget of compileTargets) {
  const compiled = await runStep({
    cwd: root,
    command: [
      process.execPath,
      "build",
      "--compile",
      "--minify",
      `--target=${compileTarget.target}`,
      entryFile,
      "--outfile",
      join(root, "dist", compileTarget.fileName),
    ],
  })

  if (compiled instanceof Error) {
    throw compiled
  }
}
