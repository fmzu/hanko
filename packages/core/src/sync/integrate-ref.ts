import { getRef } from "#/store/get-ref"
import { advanceRef } from "#/store/advance-ref"
import { chooseNextCommit } from "#/sync/choose-next-commit"
import { checkHankoHistory } from "#/sync/check-hanko-history"

type Props = {
  cwd: string
  localRef: string
  remote: string
}

/**
 * 受け取ったコミットを手元の ref に取り込む。取り込めた（または取り込む必要がない）なら true、
 * その間に手元の ref が他の書き込みで動いたら false（呼ぶ側でやり直す）。
 */
export async function integrateRef(props: Props): Promise<boolean | Error> {
  const local = await getRef({ cwd: props.cwd, ref: props.localRef })

  if (local instanceof Error) {
    return local
  }

  const checked = await checkHankoHistory({ cwd: props.cwd, local, remote: props.remote })

  if (checked instanceof Error) {
    return checked
  }

  const next = await chooseNextCommit({ cwd: props.cwd, local, remote: props.remote })

  if (next instanceof Error) {
    return next
  }

  if (next === null) {
    return true
  }

  return advanceRef({ cwd: props.cwd, ref: props.localRef, commit: next, parent: local })
}
