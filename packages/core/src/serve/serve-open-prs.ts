import type { Author } from "#/event/types"
import type { Pr } from "#/pr/types"
import { servePrSafely } from "#/serve/serve-pr-safely"
import type { ServedPr } from "#/serve/types"

type Props = {
  cwd: string
  remote: string
  author: Author
  prs: ReadonlyArray<Pr>
}

/** 開いている PR だけを1件ずつ見回る（確認は1つずつ流す）。マージ済み・閉じた PR は見回らない */
export async function serveOpenPrs(props: Props): Promise<ReadonlyArray<ServedPr>> {
  const served: Array<ServedPr> = []

  for (const pr of props.prs.filter((listed) => listed.state === "open")) {
    served.push(
      await servePrSafely({ cwd: props.cwd, remote: props.remote, author: props.author, pr }),
    )
  }

  return served
}
