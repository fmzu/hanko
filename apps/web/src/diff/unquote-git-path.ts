import { toEscapeBytes } from "@/diff/to-escape-bytes"

/**
 * git が `"..."` で囲んで出したパスを元に戻す。日本語などは `\346\227\245` のような8進のバイトで出るので、
 * バイトに戻してから UTF-8 として読む。囲まれていなければそのまま。
 */
export function unquoteGitPath(path: string): string {
  if (!path.startsWith('"') || !path.endsWith('"')) {
    return path
  }

  const bytes: Array<number> = []

  for (const match of path.slice(1, -1).matchAll(/\\([0-7]{3}|.)|([^\\]+)/gsu)) {
    if (match[1] !== undefined) {
      bytes.push(...toEscapeBytes(match[1]))
    }
    if (match[2] !== undefined) {
      bytes.push(...new TextEncoder().encode(match[2]))
    }
  }

  return new TextDecoder().decode(new Uint8Array(bytes))
}
