import type { HankoEvent } from "#/event/types"

/**
 * 出来事を並べる順番を決める。どの PC で読んでも同じ順になることが目的。
 * lamport → 書いた人のメール → 出来事の ID の順に比べる。
 */
export function compareEvents(left: HankoEvent, right: HankoEvent): number {
  if (left.lamport !== right.lamport) {
    return left.lamport - right.lamport
  }

  if (left.author.email !== right.author.email) {
    return left.author.email < right.author.email ? -1 : 1
  }

  if (left.id === right.id) {
    return 0
  }

  return left.id < right.id ? -1 : 1
}
