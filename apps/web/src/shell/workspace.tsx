import { useSuspenseQuery } from "@tanstack/react-query"
import { apiClient } from "@/api-client"
import { AddRepoForm } from "@/repo/add-repo-form"
import { RepoPicker } from "@/repo/repo-picker"
import type { Route } from "@/route/types"
import { RouteView } from "@/shell/route-view"
import { readErrorMessage } from "@/shell/read-error-message"
import { toSection } from "@/route/to-section"
import { NavTab } from "@/shell/nav-tab"

const reposEndpoint = apiClient.api.repos

type Props = {
  route: Route
}

/** 画面の枠。リポジトリを選び（選んでいなければ最初のもの）、PR・Issue を切り替える */
export function Workspace(props: Props) {
  const query = useSuspenseQuery({
    queryKey: [reposEndpoint.$path()],
    queryFn: async () => {
      const res = await reposEndpoint.$get()
      if (!res.ok) throw new Error(readErrorMessage(await res.text()))
      return await res.json()
    },
  })
  const repo = props.route.repo ?? query.data.repos[0]?.path ?? null
  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      <header className="flex flex-wrap items-center gap-4">
        <h1 className="text-lg font-bold">hanko</h1>
        <RepoPicker repos={query.data.repos} current={repo} />
        <nav className="flex gap-4 text-sm">
          <NavTab
            route={{ repo, view: "prs", id: null }}
            active={toSection(props.route.view) === "prs"}
            label="PR"
          />
          <NavTab
            route={{ repo, view: "issues", id: null }}
            active={toSection(props.route.view) === "issues"}
            label="Issue"
          />
        </nav>
        <AddRepoForm />
      </header>
      {repo === null ? (
        <p className="text-sm text-muted-foreground">
          リポジトリが無い。上でフォルダのパスを入れて登録する
        </p>
      ) : (
        <RouteView route={{ ...props.route, repo }} />
      )}
    </div>
  )
}
