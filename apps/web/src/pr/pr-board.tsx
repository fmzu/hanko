import { useSuspenseQuery } from "@tanstack/react-query"
import { useCallback, useState } from "react"
import { apiClient } from "@/api-client"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { MergeButton } from "@/merge/merge-button"
import { toggleSelection } from "@/merge/toggle-selection"
import { toTitleMap } from "@/merge/to-title-map"
import { PrBoardRow } from "@/pr/pr-board-row"
import { readErrorMessage } from "@/shell/read-error-message"

const prsEndpoint = apiClient.api.prs

type Props = {
  repo: string
}

/**
 * マージ待ちの一覧。マージできる PR にチェックを付け、一覧の上から順にまとめてマージする。
 * マージの最中は、選んだ PR をそのまま残して変えられなくし、終わったら選びを外す。
 * serve が確認を流し直すので、5 秒ごとに読み直す（確認中 → 合格・不合格が画面に出る）。
 */
export function PrBoard(props: Props) {
  const allState = useState(false)
  const selectedState = useState<ReadonlyArray<string>>([])
  const all = allState[0]
  const setAll = allState[1]
  const selected = selectedState[0]
  const setSelected = selectedState[1]
  const mergingState = useState(false)
  const merging = mergingState[0]
  const setMerging = mergingState[1]
  const query = useSuspenseQuery({
    queryKey: [prsEndpoint.$path(), props.repo, all],
    queryFn: async () => {
      const res = await prsEndpoint.$get({ query: { repo: props.repo, all: all ? "1" : "0" } })
      if (!res.ok) throw new Error(readErrorMessage(await res.text()))
      return await res.json()
    },
    refetchInterval: 5000,
  })
  const prIds = query.data.prs.filter((pr) => selected.includes(pr.id)).map((pr) => pr.id)
  const finish = useCallback(() => {
    setSelected([])
    setMerging(false)
  }, [setSelected, setMerging])

  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2">
        <MergeButton
          repo={props.repo}
          prIds={prIds}
          label={prIds.length === 0 ? "マージ" : `マージ（${prIds.length} 件）`}
          disabled={false}
          titles={toTitleMap(query.data.prs)}
          onStarted={() => setMerging(true)}
          onFinished={finish}
          hiddenUntilStarted={false}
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
      {query.data.failures.length === 0 ? null : (
        <p className="text-sm text-destructive">
          読めなかった PR: {query.data.failures.join(" / ")}
        </p>
      )}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-10" />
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
              checked={selected.includes(pr.id)}
              locked={merging}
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
