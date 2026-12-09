const quoted = /"(?:[^"\\]|\\.)*"/u
const leadingQuoted = new RegExp(`^${quoted.source}`, "u")
const trailingQuoted = new RegExp(` (${quoted.source})$`, "u")

/**
 * `diff --git a/x b/x` の見出しの、前と後のパスの部分を分ける（a/・b/ は付いたまま）。
 * 日本語などを含むパスは `"a/\346..."` のように引用符で囲まれるので、それを1つの塊として読む。
 * 囲まれていなければ、前と後は同じパスなので（名前の変更は追わない）、真ん中で分ける。
 */
export function splitHeaderPaths(line: string): { old: string; new: string } {
  const rest = line.replace(/^diff --git /, "")
  const first = leadingQuoted.exec(rest)?.[0]

  if (first !== undefined) {
    return { old: first, new: rest.slice(first.length + 1) }
  }

  const last = trailingQuoted.exec(rest)?.[1]

  if (last !== undefined) {
    return { old: rest.slice(0, -last.length - 1), new: last }
  }

  const half = (rest.length - 1) / 2

  return { old: rest.slice(0, half), new: rest.slice(half + 1) }
}
