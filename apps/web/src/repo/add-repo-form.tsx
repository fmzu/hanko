import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { apiClient } from "@/api-client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { goTo } from "@/route/go-to"
import { readErrorMessage } from "@/shell/read-error-message"

const reposEndpoint = apiClient.api.repos

/** フォルダのパスを入れてリポジトリを登録する（登録したら、そのリポジトリを開く） */
export function AddRepoForm() {
  const queryClient = useQueryClient()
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
      await queryClient.invalidateQueries({ queryKey: [reposEndpoint.$path()] })
      goTo({ repo: added.path, view: "prs", id: null })
    },
  })

  return (
    <form
      className="flex items-center gap-2"
      onSubmit={(event) => {
        event.preventDefault()
        mutation.mutate(path)
      }}
    >
      <Input
        className="w-72"
        placeholder="足すリポジトリのフォルダのパス"
        value={path}
        onChange={(event) => setPath(event.target.value)}
      />
      <Button type="submit" variant="outline" disabled={path === "" || mutation.isPending}>
        登録
      </Button>
      {mutation.error === null ? null : (
        <span className="text-sm text-destructive">{mutation.error.message}</span>
      )}
    </form>
  )
}
