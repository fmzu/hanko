import { gitText } from "#/git/git-text"

/**
 * 作業場所にコミットしていない変更（追跡していない新しいファイルも含む）があるか。git が答えなければ Error。
 * 追跡していないファイルを出さない設定（status.showUntrackedFiles=no）でも見落とさないように、出し方を指定する。
 */
export async function hasUncommittedChanges(cwd: string): Promise<boolean | Error> {
  const status = await gitText({
    cwd,
    args: ["status", "--porcelain", "--untracked-files=all"],
    input: null,
  })

  return status instanceof Error ? status : status !== ""
}
