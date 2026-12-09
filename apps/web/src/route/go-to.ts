import { toRouteHash } from "@/route/to-route-hash"
import type { Route } from "@/route/types"

/** 画面の場所を移る（URL の # を書きかえる。戻るで前の画面に戻れる） */
export function goTo(route: Route): void {
  window.location.hash = toRouteHash(route)
}
