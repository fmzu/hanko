import type { AppType } from "@hanko/api/create-app"
import { hc } from "hono/client"

/** hanko serve の API を型つきで呼ぶ（画面を配った所と同じ所へ。相対の base で1つだけ作る） */
export const apiClient = hc<AppType>("/")
