import { useRoute } from "@/route/use-route"
import { SectionBoundary } from "@/shell/section-boundary"
import { Workspace } from "@/shell/workspace"

/** 画面の一番外側。今の場所（URL の #）を読んで枠に渡す */
export function App() {
  const route = useRoute()

  return (
    <SectionBoundary>
      <Workspace route={route} />
    </SectionBoundary>
  )
}
