import { gitText } from "#/git/git-text"

type Props = {
  cwd: string
  remote: string
}

/**
 * remote の名前が、このリポジトリに登録された remote か確かめる。
 * 名前は git の引数に入るので、`--upload-pack=...` のような値でコマンドを動かされないよう、
 * `-` で始まる名前と、登録されていない名前は断る。
 */
export async function checkRemote(props: Props): Promise<true | Error> {
  if (props.remote.startsWith("-")) {
    return new Error(`remote の名前が正しくない: ${props.remote}`)
  }

  const remotes = await gitText({ cwd: props.cwd, args: ["remote"], input: null })

  if (remotes instanceof Error) {
    return remotes
  }

  if (!remotes.split("\n").includes(props.remote)) {
    return new Error(`登録されていない remote: ${props.remote}`)
  }

  return true
}
