import { gitText } from "#/git/git-text"

/** 作業場所にコミットしていない変更（追跡していない新しいファイルも含む）があるか。git が答えなければ Error */
export async function hasUncommittedChanges(cwd: string): Promise<boolean | Error> {
  const status = await gitText({ cwd, args: ["status", "--porcelain"], input: null })

  return status instanceof Error ? status : status !== ""
}
