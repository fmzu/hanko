import {
  CircleCheckIcon,
  CircleMinusIcon,
  CircleXIcon,
  GitMergeIcon,
  LoaderCircleIcon,
  type LucideIcon,
  TriangleAlertIcon,
} from "lucide-react"
import type { StatusKind, StatusTag as Tag } from "@/pr/to-status-tags"

/** 種類ごとのアイコンと色。止まっている理由が重いほど目立つ色にする。待っている間はアイコンを回す（そのうち変わると分かるように） */
const looks: Record<StatusKind, { icon: LucideIcon; className: string; iconClassName: string }> = {
  mergeable: { icon: CircleCheckIcon, className: "text-green-700", iconClassName: "" },
  waiting: {
    icon: LoaderCircleIcon,
    className: "text-muted-foreground",
    iconClassName: "animate-spin motion-reduce:animate-none",
  },
  failed: { icon: CircleXIcon, className: "text-red-700", iconClassName: "" },
  conflict: { icon: TriangleAlertIcon, className: "text-orange-700", iconClassName: "" },
  unknown: { icon: TriangleAlertIcon, className: "text-orange-700", iconClassName: "" },
  contained: { icon: CircleMinusIcon, className: "text-muted-foreground", iconClassName: "" },
  closed: { icon: CircleMinusIcon, className: "text-muted-foreground", iconClassName: "" },
  merged: { icon: GitMergeIcon, className: "text-purple-700", iconClassName: "" },
}

type Props = {
  tag: Tag
}

/** 「状態」の札1つ。アイコンと短い言葉を出し、詳しい文はマウスを乗せると出す */
export function StatusTag(props: Props) {
  const look = looks[props.tag.kind]
  const Icon = look.icon

  return (
    <span
      className={`inline-flex items-center gap-1 text-xs font-medium ${look.className}`}
      title={props.tag.detail === "" ? undefined : props.tag.detail}
    >
      <Icon className={`size-4 ${look.iconClassName}`} aria-hidden="true" />
      {props.tag.label}
    </span>
  )
}
