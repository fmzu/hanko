import { gitText } from "#/git/git-text"
import { checkRemote } from "#/sync/check-remote"

type Props = {
  cwd: string
  remote: string
}

/** hanko の記録を受け渡す remote を、このリポジトリの git config（`hanko.remote`）に覚える */
export async function setSyncRemote(props: Props): Promise<true | Error> {
  const checked = await checkRemote(props)

  if (checked instanceof Error) {
    return checked
  }

  const saved = await gitText({
    cwd: props.cwd,
    args: ["config", "hanko.remote", props.remote],
    input: null,
  })

  if (saved instanceof Error) {
    return saved
  }

  return true
}
