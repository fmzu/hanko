import {
  CircleCheckIcon,
  CircleMinusIcon,
  CircleXIcon,
  ClockIcon,
  GitMergeIcon,
  type LucideIcon,
  TriangleAlertIcon,
} from "lucide-react"
import type { StatusKind, StatusTag as Tag } from "@/pr/to-status-tags"

/** 種類ごとのアイコンと色。止まっている理由が重いほど目立つ色にする */
const looks: Record<StatusKind, { icon: LucideIcon; className: string }> = {
  mergeable: { icon: CircleCheckIcon, className: "text-green-700" },
  waiting: { icon: ClockIcon, className: "text-muted-foreground" },
  failed: { icon: CircleXIcon, className: "text-red-700" },
  conflict: { icon: TriangleAlertIcon, className: "text-orange-700" },
  unknown: { icon: TriangleAlertIcon, className: "text-orange-700" },
  contained: { icon: CircleMinusIcon, className: "text-muted-foreground" },
  closed: { icon: CircleMinusIcon, className: "text-muted-foreground" },
  merged: { icon: GitMergeIcon, className: "text-purple-700" },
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
      <Icon className="size-4" aria-hidden="true" />
      {props.tag.label}
    </span>
  )
}
