import { expect, test } from "bun:test"
import { mkdir, writeFile } from "node:fs/promises"
import { join } from "node:path"
import { readCheckConfig } from "#/check/read-check-config"
import { gitText } from "#/git/git-text"
import { makeTempRepo } from "#/test/make-temp-repo"

/** テスト用に、.hanko/checks.json を置いたコミットを作ってその SHA を返す */
async function commitConfig(cwd: string, text: string): Promise<string> {
  await mkdir(join(cwd, ".hanko"), { recursive: true })
  await writeFile(join(cwd, ".hanko", "checks.json"), text)
  await gitText({ cwd, args: ["add", "."], input: null })
  await gitText({ cwd, args: ["commit", "--quiet", "-m", "設定"], input: null })

  return String(await gitText({ cwd, args: ["rev-parse", "HEAD"], input: null }))
}

test("入れ先のコミットの設定を読む", async () => {
  const cwd = await makeTempRepo()
  const targetSha = await commitConfig(
    cwd,
    JSON.stringify({ checks: [{ name: "test", kind: "test", command: ["bun", "test"] }] }),
  )

  expect(await readCheckConfig({ cwd, targetSha })).toMatchObject({ checks: [{ name: "test" }] })
})

test("設定が無ければ null、形が違えば Error", async () => {
  const cwd = await makeTempRepo()

  await gitText({ cwd, args: ["commit", "--quiet", "--allow-empty", "-m", "a"], input: null })

  const empty = String(await gitText({ cwd, args: ["rev-parse", "HEAD"], input: null }))
  const broken = await commitConfig(cwd, "{ checks: ")

  expect(await readCheckConfig({ cwd, targetSha: empty })).toBeNull()
  expect(await readCheckConfig({ cwd, targetSha: broken })).toBeInstanceOf(Error)
})
