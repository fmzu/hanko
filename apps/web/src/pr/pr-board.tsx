import { useSuspenseQuery } from "@tanstack/react-query"
import { useState } from "react"
import { apiClient } from "@/api-client"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { MergeProgress } from "@/merge/merge-progress"
import { StartMergeButton } from "@/merge/start-merge-button"
import { toggleSelection } from "@/merge/toggle-selection"
import { toTitleMap } from "@/merge/to-title-map"
import { PrBoardRow } from "@/pr/pr-board-row"
import { readErrorMessage } from "@/shell/read-error-message"

const prsEndpoint = apiClient.api.prs

type Props = {
  repo: string
}

/** 始めたまとめてマージ。入ったあとは一覧から消えるので、題名は始めたときに覚えておく */
type StartedJob = {
  id: string
  titles: Record<string, string>
}

/**
 * マージ待ちの一覧。マージできる PR にチェックを付け、付けた順にまとめてマージする。
 * serve が確認を流し直すので、5 秒ごとに読み直す（確認中 → 合格・不合格が画面に出る）。
 */
export function PrBoard(props: Props) {
  const allState = useState(false)
  const selectedState = useState<ReadonlyArray<string>>([])
  const jobState = useState<StartedJob | null>(null)
  const all = allState[0]
  const setAll = allState[1]
  const selected = selectedState[0]
  const setSelected = selectedState[1]
  const job = jobState[0]
  const setJob = jobState[1]
  const query = useSuspenseQuery({
    queryKey: [prsEndpoint.$path(), props.repo, all],
    queryFn: async () => {
      const res = await prsEndpoint.$get({ query: { repo: props.repo, all: all ? "1" : "0" } })
      if (!res.ok) throw new Error(readErrorMessage(await res.text()))
      return await res.json()
    },
    refetchInterval: 5000,
  })

  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2">
        <StartMergeButton
          repo={props.repo}
          prIds={selected}
          label={selected.length === 0 ? "マージ" : `マージ（${selected.length} 件）`}
          disabled={false}
          onStarted={(started) => {
            setJob({ id: started, titles: toTitleMap(query.data.prs) })
            setSelected([])
          }}
        />
        <div className="ml-auto flex rounded-md border p-0.5">
          <Button size="sm" variant={all ? "ghost" : "secondary"} onClick={() => setAll(false)}>
            開いている
          </Button>
          <Button size="sm" variant={all ? "secondary" : "ghost"} onClick={() => setAll(true)}>
            すべて
          </Button>
        </div>
      </div>
      {job === null ? null : <MergeProgress jobId={job.id} titles={job.titles} />}
      {query.data.failures.length === 0 ? null : (
        <p className="text-sm text-destructive">
          読めなかった PR: {query.data.failures.join(" / ")}
        </p>
      )}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-16">順</TableHead>
            <TableHead>題名</TableHead>
            <TableHead>状態</TableHead>
            <TableHead>更新</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {query.data.prs.map((pr) => (
            <PrBoardRow
              key={pr.id}
              repo={props.repo}
              pr={pr}
              order={selected.indexOf(pr.id) + 1}
              onToggle={() => setSelected(toggleSelection(selected, pr.id))}
            />
          ))}
        </TableBody>
      </Table>
      {query.data.prs.length === 0 ? (
        <p className="text-sm text-muted-foreground">PR は無い</p>
      ) : null}
    </section>
  )
}
