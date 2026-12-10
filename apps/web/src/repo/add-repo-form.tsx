import { useMutation, useQueryClient } from "@tanstack/react-query"
import { PlusIcon, XIcon } from "lucide-react"
import { useState } from "react"
import { apiClient } from "@/api-client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { goTo } from "@/route/go-to"
import { readErrorMessage } from "@/shell/read-error-message"

const reposEndpoint = apiClient.api.repos

type Props = {
  /** 最初から入力欄を開いておくか（リポジトリが1つも無いとき） */
  defaultOpen: boolean
}

/**
 * 「＋ リポジトリ」を押すと入力欄が開き、フォルダのパスを入れてリポジトリを登録する（登録したら、そのリポジトリを開く）。
 * ふだんは使わないので、押すまでは入力欄を出さない
 */
export function AddRepoForm(props: Props) {
  const queryClient = useQueryClient()
  const openState = useState(props.defaultOpen)
  const open = openState[0]
  const setOpen = openState[1]
  const pathState = useState("")
  const path = pathState[0]
  const setPath = pathState[1]
  const mutation = useMutation({
    mutationFn: async (directory: string) => {
      const res = await reposEndpoint.$post({ json: { path: directory } })
      if (!res.ok) throw new Error(readErrorMessage(await res.text()))
      return await res.json()
    },
    onSuccess: async (added) => {
      setPath("")
      setOpen(false)
      await queryClient.invalidateQueries({ queryKey: [reposEndpoint.$path()] })
      goTo({ repo: added.path, view: "prs", id: null })
    },
  })

  if (!open) {
    return (
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <PlusIcon aria-hidden="true" />
        リポジトリ
      </Button>
    )
  }

  return (
    <form
      className="flex items-center gap-2"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setOpen(false)
        }
      }}
      onSubmit={(event) => {
        event.preventDefault()
        mutation.mutate(path)
      }}
    >
      <Input
        className="w-72"
        placeholder="/Users/you/projects/app"
        aria-label="足すリポジトリのフォルダのパス"
        autoFocus
        value={path}
        onChange={(event) => setPath(event.target.value)}
      />
      <Button type="submit" variant="outline" disabled={path === "" || mutation.isPending}>
        追加
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="やめる"
        onClick={() => setOpen(false)}
      >
        <XIcon aria-hidden="true" />
      </Button>
      {mutation.error === null ? null : (
        <span className="text-sm text-destructive">{mutation.error.message}</span>
      )}
    </form>
  )
}
