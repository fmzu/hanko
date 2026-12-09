import type { Route } from "@/route/types"

/** URL の # の後ろ（`#/prs/<ID>?repo=<パス>` の形）から画面の場所を読む。読めない形なら PR の一覧 */
export function readRoute(hash: string): Route {
  const url = new URL(hash.replace(/^#/, ""), "http://hanko.invalid")
  const parts = url.pathname.split("/").filter((part) => part !== "")
  const repo = url.searchParams.get("repo")
  const section = parts[0] === "issues" ? "issues" : "prs"
  const id = parts[1] ?? null

  if (section === "issues") {
    return { repo, view: id === null ? "issues" : "issue", id }
  }

  return { repo, view: id === null ? "prs" : "pr", id }
}
