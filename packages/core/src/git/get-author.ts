import { gitText } from "#/git/git-text"
import type { Author } from "#/event/types"

/** 出来事を書いた人として、git の user.name と user.email を読む。どちらかが無ければ Error */
export async function getAuthor(cwd: string): Promise<Author | Error> {
  const name = await gitText({ cwd, args: ["config", "user.name"], input: null })
  const email = await gitText({ cwd, args: ["config", "user.email"], input: null })

  if (name instanceof Error || email instanceof Error || name === "" || email === "") {
    return new Error("git の user.name と user.email を設定してください")
  }

  return { name, email }
}
