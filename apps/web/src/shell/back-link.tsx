import { ArrowLeftIcon } from "lucide-react"
import type { ReactNode } from "react"

type Props = {
  href: string
  children: ReactNode
}

/** 詳細から一覧へ戻るリンク。題の上に置く */
export function BackLink(props: Props) {
  return (
    <a
      className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      href={props.href}
    >
      <ArrowLeftIcon aria-hidden="true" className="size-4" />
      {props.children}
    </a>
  )
}
