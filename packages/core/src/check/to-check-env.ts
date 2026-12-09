import type { Pr } from "#/pr/types"

/**
 * 確認のコマンドに渡す環境変数。AI レビューのコマンドが、どの PR のどの差分を見ればよいか分かるように。
 * 例: `git diff $HANKO_TARGET_SHA...$HANKO_HEAD_SHA`、`hanko review add $HANKO_PR_ID ...`
 */
export function toCheckEnv(pr: Pr, headSha: string, targetSha: string): Record<string, string> {
  return {
    HANKO_PR_ID: pr.id,
    HANKO_HEAD_SHA: headSha,
    HANKO_SOURCE_BRANCH: pr.sourceBranch,
    HANKO_TARGET_BRANCH: pr.targetBranch,
    HANKO_TARGET_SHA: targetSha,
  }
}
