import { toRouteHash } from "@/route/to-route-hash"
import type { Route } from "@/route/types"

type Props = {
  route: Route
  active: boolean
  label: string
}

/** PR と Issue を切り替えるつまみ。今いる区切りは太く出す */
export function NavTab(props: Props) {
  return (
    <a
      className={props.active ? "font-semibold" : "text-muted-foreground hover:underline"}
      aria-current={props.active ? "page" : undefined}
      href={toRouteHash(props.route)}
    >
      {props.label}
    </a>
  )
}
