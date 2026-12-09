import { useQuery } from "@tanstack/react-query"
import { useState } from "react"
import { apiClient } from "@/api-client"
import { Button } from "@/components/ui/button"
import { DiffView } from "@/diff/diff-view"
import { readErrorMessage } from "@/shell/read-error-message"

const diffEndpoint = apiClient.api.prs.diff

type Props = {
  repo: string
  prId: string
  /** 今の head。進んだら差分を読み直す（新しい確認の結果と古い差分を並べないため） */
  headSha: string
}

/** 差分。大きくなりうるので、開いたときだけ読む */
export function PrDiff(props: Props) {
  const openState = useState(false)
  const open = openState[0]
  const setOpen = openState[1]
  const query = useQuery({
    queryKey: [diffEndpoint.$path(), props.repo, props.prId, props.headSha],
    queryFn: async () => {
      const res = await diffEndpoint.$get({ query: { repo: props.repo, id: props.prId } })
      if (!res.ok) throw new Error(readErrorMessage(await res.text()))
      return await res.json()
    },
    enabled: open,
  })

  return (
    <div className="space-y-2">
      <Button size="sm" variant="outline" onClick={() => setOpen(!open)}>
        {open ? "差分を閉じる" : "差分を開く"}
      </Button>
      {open && query.isPending ? <p className="text-muted-foreground">読みこみ中…</p> : null}
      {open && query.error !== null ? (
        <p className="text-destructive">{query.error.message}</p>
      ) : null}
      {open && query.data !== undefined ? <DiffView diff={query.data.diff} /> : null}
    </div>
  )
}
