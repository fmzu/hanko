/** 形が違って読み飛ばしたコミットがあれば、その注意（1件が壊れていても残りは読めたことを知らせる） */
export function toSkippedWarnings(
  label: string,
  entities: ReadonlyArray<{ id: string; skippedCommits: ReadonlyArray<string> }>,
): ReadonlyArray<string> {
  return entities
    .filter((entity) => entity.skippedCommits.length > 0)
    .map(
      (entity) =>
        `${label} ${entity.id} で、形の違う記録を読み飛ばした: ${entity.skippedCommits.join(", ")}`,
    )
}
