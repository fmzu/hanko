import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render } from "@testing-library/react"
import { type ReactNode, Suspense } from "react"

/**
 * React Query と Suspense の中で描く（テストごとに新しいキャッシュ。失敗をくり返し読まない）。
 * 包みは wrapper で渡すので、rerender しても同じキャッシュのまま描きかえる。
 */
export function renderWithQuery(node: ReactNode): ReturnType<typeof render> {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })

  return render(node, {
    wrapper: (props: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>
        <Suspense fallback={<p>読みこみ中…</p>}>{props.children}</Suspense>
      </QueryClientProvider>
    ),
  })
}
