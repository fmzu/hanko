import { getResultDir } from "#/check/get-result-dir"
import { getCommit } from "#/git/get-commit"
import type { Pr } from "#/pr/types"

type Props = {
  cwd: string
  remote: string
  pr: Pr
  headSha: string
}

/** 確認を流す相手を決める。入れ先の今の先頭（置き場から受け取ったもの）と、結果を置くフォルダ */
export async function readCheckPlace(
  props: Props,
): Promise<{ targetSha: string; resultDir: string } | Error> {
  const revision = `refs/remotes/${props.remote}/${props.pr.targetBranch}`
  const targetSha = await getCommit({ cwd: props.cwd, revision })

  if (targetSha instanceof Error) {
    return targetSha
  }

  const resultDir = await getResultDir({
    cwd: props.cwd,
    prId: props.pr.id,
    headSha: props.headSha,
  })

  if (resultDir instanceof Error) {
    return resultDir
  }

  return { targetSha, resultDir }
}
