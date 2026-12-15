import Markdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { MarkdownImage } from "@/markdown/markdown-image"
import { MarkdownLink } from "@/markdown/markdown-link"

type Props = {
  text: string
}

const components = { a: MarkdownLink, img: MarkdownImage }
const plugins = [remarkGfm]

/**
 * AI や人が書いた本文を Markdown として出す（見出し・箇条書き・コード・表）。
 * 本文の中の HTML は出さず、javascript: などの危ないリンクも消す（react-markdown の既定のまま）。画像はリンクにする
 */
export function MarkdownText(props: Props) {
  return (
    <div className="markdown">
      <Markdown remarkPlugins={plugins} components={components}>
        {props.text}
      </Markdown>
    </div>
  )
}
