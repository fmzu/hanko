import { mkdtemp } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { gitText } from "#/git/git-text"

/**
 * テスト用に、一時フォルダへ本物の git リポジトリを作ってその場所を返す。
 * コミットを作れるように、名前とメールもそのリポジトリにだけ設定する。
 * objectFormat で SHA-1 と SHA-256 のリポジトリを選べる。
 */
export async function makeTempRepo(objectFormat: "sha1" | "sha256" = "sha1"): Promise<string> {
  const directory = await mkdtemp(join(tmpdir(), "hanko-test-"))

  await gitText({
    cwd: directory,
    args: ["init", "--quiet", `--object-format=${objectFormat}`],
    input: null,
  })
  await gitText({ cwd: directory, args: ["config", "user.name", "テスト"], input: null })
  await gitText({ cwd: directory, args: ["config", "user.email", "test@example.com"], input: null })

  return directory
}
