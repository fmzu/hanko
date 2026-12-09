import { fetchBranches } from "#/sync/fetch-branches"
import { pullHanko } from "#/sync/pull-hanko"

type Props = {
  cwd: string
  remote: string
}

/**
 * マージを試す前に、置き場のブランチと hanko の記録を受け取る（別の PC で閉じた・head を動かした・確認を流した記録も見て判定するため）。
 * マージは取り消せないので、受け取れない記録が1つでもあれば止める。
 */
export async function pullForMerge(props: Props): Promise<null | Error> {
  const fetched = await fetchBranches(props)

  if (fetched instanceof Error) {
    return new Error(`置き場のブランチを受け取れない: ${fetched.message}`)
  }

  const pulled = await pullHanko(props)

  if (pulled instanceof Error) {
    return new Error(`置き場から記録を受け取れない: ${pulled.message}`)
  }

  if (pulled.failures.length > 0) {
    return new Error(
      `取り込めない記録がある: ${pulled.failures.map((failure) => failure.ref).join(", ")}`,
    )
  }

  return null
}
