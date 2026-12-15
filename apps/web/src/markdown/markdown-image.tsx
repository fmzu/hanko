import type { ComponentProps } from "react"
import { MarkdownLink } from "@/markdown/markdown-link"

/** 本文の中の画像は描かずにリンクにする（開いただけで外のサーバーへ読みに行かないように） */
export function MarkdownImage(props: ComponentProps<"img">) {
  const src = typeof props.src === "string" ? props.src : ""

  return <MarkdownLink href={src}>{props.alt || src}</MarkdownLink>
}
