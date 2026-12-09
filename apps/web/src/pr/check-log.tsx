import { useQuery } from "@tanstack/react-query"
import { apiClient } from "@/api-client"
import { readErrorMessage } from "@/shell/read-error-message"

const logEndpoint = apiClient.api.prs.log

type Props = {
  repo: string
  prId: string
  headSha: string
  logFile: string
}

/** 確認のコマンド1つのログ */
export function CheckLog(props: Props) {
  const query = useQuery({
    queryKey: [logEndpoint.$path(), props.repo, props.prId, props.headSha, props.logFile],
    queryFn: async () => {
      const res = await logEndpoint.$get({
        query: { repo: props.repo, id: props.prId, head: props.headSha, log: props.logFile },
      })
      if (!res.ok) throw new Error(readErrorMessage(await res.text()))
      return await res.json()
    },
  })

  if (query.error !== null) {
    return <p className="text-destructive">{query.error.message}</p>
  }

  if (query.data === undefined || query.data.log === "") {
    return (
      <p className="p-3 text-xs text-muted-foreground">
        {query.data === undefined ? "読みこみ中…" : "（出力なし）"}
      </p>
    )
  }

  return <pre className="max-h-80 overflow-auto p-3 font-mono text-xs">{query.data.log}</pre>
}
