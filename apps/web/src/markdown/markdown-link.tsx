import type { ComponentProps } from "react"

/** 本文の中のリンク。画面から離れないように、別のタブで開く */
export function MarkdownLink(props: ComponentProps<"a">) {
  return (
    <a href={props.href} target="_blank" rel="noreferrer">
      {props.children}
    </a>
  )
}
