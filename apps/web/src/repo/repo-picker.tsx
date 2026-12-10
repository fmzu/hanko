import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { goTo } from "@/route/go-to"
import { FolderGit2Icon } from "lucide-react"

type Props = {
  repos: ReadonlyArray<{ path: string; name: string }>
  current: string | null
}

/** 登録したリポジトリを切り替える（切り替えたら、そのリポジトリの PR の一覧へ） */
export function RepoPicker(props: Props) {
  return (
    <Select
      value={props.current ?? ""}
      onValueChange={(repo) => goTo({ repo, view: "prs", id: null })}
    >
      <SelectTrigger
        className="w-64 justify-start [&>[data-slot=select-value]]:flex-1"
        aria-label="リポジトリ"
      >
        <FolderGit2Icon aria-hidden="true" />
        <SelectValue placeholder="リポジトリが無い" />
      </SelectTrigger>
      <SelectContent>
        {props.repos.map((repo) => (
          <SelectItem key={repo.path} value={repo.path} title={repo.path}>
            {repo.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
