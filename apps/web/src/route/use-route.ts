import { useSyncExternalStore } from "react"
import { readRoute } from "@/route/read-route"
import { subscribeHash } from "@/route/subscribe-hash"
import type { Route } from "@/route/types"

/** 今の画面の場所。URL の # を正本にして、状態として別に持たない */
export function useRoute(): Route {
  return readRoute(useSyncExternalStore(subscribeHash, () => window.location.hash))
}
