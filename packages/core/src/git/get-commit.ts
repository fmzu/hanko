import { getRef } from "#/store/get-ref"

type Props = {
  cwd: string
  revision: string
}

/** revision がコミットを指していれば、そのコミットを返す。無い・コミットでなければ Error */
export async function getCommit(props: Props): Promise<string | Error> {
  const commit = await getRef({ cwd: props.cwd, ref: props.revision })

  if (commit === null) {
    return new Error(`コミットではない: ${props.revision}`)
  }

  return commit
}
