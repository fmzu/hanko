import { QueryErrorResetBoundary } from "@tanstack/react-query"
import { type ReactNode, Suspense } from "react"
import { ErrorBoundary } from "react-error-boundary"
import { Button } from "@/components/ui/button"

type Props = {
  children: ReactNode
}

/** 一覧・詳細などの区切りごとに、読みこみ中と失敗を出す（1つの区切りの失敗で画面全体を消さない）。失敗したらやり直せる */
export function SectionBoundary(props: Props) {
  return (
    <QueryErrorResetBoundary>
      {(resetState) => (
        <ErrorBoundary
          onReset={resetState.reset}
          fallbackRender={(fallback) => (
            <div className="space-y-2 rounded-md border border-destructive/40 p-4 text-sm">
              <p className="text-destructive">読めなかった: {String(fallback.error)}</p>
              <Button size="sm" variant="outline" onClick={fallback.resetErrorBoundary}>
                もう一度読む
              </Button>
            </div>
          )}
        >
          <Suspense fallback={<p className="text-sm text-muted-foreground">読みこみ中…</p>}>
            {props.children}
          </Suspense>
        </ErrorBoundary>
      )}
    </QueryErrorResetBoundary>
  )
}
