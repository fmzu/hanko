import { toSection } from "@/route/to-section"
import type { Route } from "@/route/types"

/** 画面の場所を、URL の # の後ろにする（readRoute の逆） */
export function toRouteHash(route: Route): string {
  const section = toSection(route.view)
  const path = route.id === null ? `/${section}` : `/${section}/${encodeURIComponent(route.id)}`
  const query =
    route.repo === null ? "" : `?${new URLSearchParams({ repo: route.repo }).toString()}`

  return `#${path}${query}`
}
