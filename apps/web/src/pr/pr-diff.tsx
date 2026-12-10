import { useQuery } from "@tanstack/react-query"
import type { ReactNode } from "react"
import { apiClient } from "@/api-client"
import { DiffView } from "@/diff/diff-view"
import { readErrorMessage } from "@/shell/read-error-message"

const diffEndpoint = apiClient.api.prs.diff

type Props = {
  repo: string
  prId: string
  /** 今の head。進んだら差分を読み直す（新しい確認の結果と古い差分を並べないため） */
  headSha: string
  heading: ReactNode
}

/** 差分。マージを決めるのに読むものなので、開いた画面ですぐ読む */
export function PrDiff(props: Props) {
  const query = useQuery({
    queryKey: [diffEndpoint.$path(), props.repo, props.prId, props.headSha],
    queryFn: async () => {
      const res = await diffEndpoint.$get({ query: { repo: props.repo, id: props.prId } })
      if (!res.ok) throw new Error(readErrorMessage(await res.text()))
      return await res.json()
    },
  })

  if (query.data !== undefined) {
    return (
      <DiffView diff={query.data.diff} generated={query.data.generated} heading={props.heading} />
    )
  }

  return (
    <div className="space-y-2">
      {props.heading}
      {query.error === null ? (
        <p className="text-muted-foreground">読みこみ中…</p>
      ) : (
        <p className="text-destructive">{query.error.message}</p>
      )}
    </div>
  )
}
