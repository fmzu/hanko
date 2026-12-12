import { getMergeBase } from "#/git/get-merge-base"
import { getChangedFiles } from "#/check/get-changed-files"
import { getRewrittenFiles } from "#/check/get-rewritten-files"
import { hasScriptsChange } from "#/check/has-scripts-change"
import { isTestPath } from "#/check/is-test-path"
import type { CheckMarks } from "#/check/types"

type Props = {
  cwd: string
  targetSha: string
  headSha: string
}

/**
 * PR が、もとからあるテストのファイルを書きかえた・消したか、確認の設定（.hanko/）・package.json の scripts を変えたか（目印にする）。
 * テストを足しただけでは、もとの確認をすり抜けられないので数えない。
 */
export async function getCheckMarks(props: Props): Promise<CheckMarks | Error> {
  const range = { cwd: props.cwd, left: props.targetSha, right: props.headSha }
  const baseSha = await getMergeBase(range)

  if (baseSha instanceof Error) {
    return baseSha
  }

  const changedFiles = await getChangedFiles({ cwd: props.cwd, baseSha, headSha: props.headSha })

  if (changedFiles instanceof Error) {
    return changedFiles
  }

  const rewrittenFiles = await getRewrittenFiles({
    cwd: props.cwd,
    baseSha,
    headSha: props.headSha,
  })

  if (rewrittenFiles instanceof Error) {
    return rewrittenFiles
  }

  const touchesScripts = await hasScriptsChange({ ...props, baseSha, changedFiles })

  return {
    touchesTests: rewrittenFiles.some(isTestPath),
    touchesCheckConfig: changedFiles.some((path) => path.startsWith(".hanko/")),
    touchesScripts,
  }
}
