import type { WebFiles } from "@hanko/api/types"

/** 待ち受けを始めたときに出す、開く場所。画面のファイルが無ければ API の場所と、画面の組み立て方を出す */
export function toServingMessage(origin: string, webFiles: WebFiles): string {
  if (webFiles.size === 0) {
    return `API: ${origin}/api/（画面はまだ組み立てていない: bun run build）`
  }

  return `画面: ${origin}/`
}
