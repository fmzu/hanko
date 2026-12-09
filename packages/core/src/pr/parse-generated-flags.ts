/**
 * `git check-attr -z linguist-generated` の出力（パス・属性名・値を NUL で区切ったもの）を、
 * パス → 自動で作られるか（true）、そうでないと書かれているか（false）にする。書かれていないパスは入れない
 */
export function parseGeneratedFlags(output: string): Record<string, boolean> {
  const parts = output.split("\0")
  const flags: Record<string, boolean> = {}

  for (const index of Array.from({ length: Math.floor(parts.length / 3) }, (_, i) => i * 3)) {
    const path = parts[index] ?? ""
    const value = parts[index + 2] ?? "unspecified"

    if (value === "set" || value === "true") {
      flags[path] = true
    }

    if (value === "unset" || value === "false") {
      flags[path] = false
    }
  }

  return flags
}
