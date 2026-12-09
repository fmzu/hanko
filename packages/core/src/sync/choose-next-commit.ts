import { getCommit } from "#/git/get-commit"
import { compareHistory } from "#/sync/compare-history"
import { writeJoinCommit } from "#/sync/write-join-commit"

type Props = {
  cwd: string
  local: string | null
  remote: string
}

/**
 * 受け取った記録（remote）を手元（local）に取り込んだあと、手元の ref が指すべきコミットを決める。
 * 何も変えなくてよければ null（手元が同じか進んでいる）。手元が無いか遅れていれば remote、
 * 分かれていれば2つをつなぐコミットを作って返す。手元の記録は決して捨てない。
 * 受け取ったものがコミットでなければ Error（ref を消したり壊したりしないため）。
 */
export async function chooseNextCommit(props: Props): Promise<string | null | Error> {
  const remote = await getCommit({ cwd: props.cwd, revision: props.remote })

  if (remote instanceof Error || props.local === null) {
    return remote
  }

  const relation = await compareHistory({ cwd: props.cwd, local: props.local, remote })

  if (relation === "included") {
    return null
  }

  if (relation === "behind") {
    return remote
  }

  if (relation instanceof Error) {
    return relation
  }

  return writeJoinCommit({ cwd: props.cwd, local: props.local, remote })
}
