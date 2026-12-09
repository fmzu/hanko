import { isAncestor } from "#/git/is-ancestor"

type Props = {
  cwd: string
  local: string
  remote: string
}

/**
 * 手元と受け取った記録の関係を調べる。
 * `included`：受け取ったものは手元に含まれている（同じか手元が進んでいる）、
 * `behind`：手元は受け取ったものに含まれている（手元が遅れている）、`diverged`：分かれている。
 */
export async function compareHistory(
  props: Props,
): Promise<"included" | "behind" | "diverged" | Error> {
  const answers = await Promise.all([
    isAncestor({ cwd: props.cwd, ancestor: props.remote, descendant: props.local }),
    isAncestor({ cwd: props.cwd, ancestor: props.local, descendant: props.remote }),
  ])
  const remoteIncluded = answers[0]
  const localIncluded = answers[1]

  if (remoteIncluded instanceof Error) {
    return remoteIncluded
  }

  if (localIncluded instanceof Error) {
    return localIncluded
  }

  if (remoteIncluded) {
    return "included"
  }

  return localIncluded ? "behind" : "diverged"
}
