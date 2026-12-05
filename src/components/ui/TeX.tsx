import katex from 'katex'
import { memo, useMemo } from 'react'

/** Render a TeX string with KaTeX. Errors are shown inline instead of crashing the page. */
export const TeX = memo(function TeX({ tex, block = false, className = '' }: { tex: string; block?: boolean; className?: string }) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(tex, { displayMode: block, throwOnError: false, strict: 'ignore', trust: false })
    } catch {
      return tex
    }
  }, [tex, block])
  const Tag = block ? 'div' : 'span'
  return <Tag className={className} dangerouslySetInnerHTML={{ __html: html }} />
})
