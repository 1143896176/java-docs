import DefaultTheme from 'vitepress/theme'
import type { EnhanceAppContext } from 'vitepress'
import './custom.css'

let mermaidPromise: Promise<any> | null = null

function loadMermaid() {
  if (!mermaidPromise) {
    mermaidPromise = import(
      /* @vite-ignore */ 'https://cdn.jsdelivr.net/npm/mermaid@11.4.1/dist/mermaid.esm.min.mjs'
    )
      .then((m) => {
        const mermaid = m.default
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'loose',
          theme: document.documentElement.classList.contains('dark') ? 'dark' : 'default'
        })
        return mermaid
      })
      .catch((err) => {
        mermaidPromise = null
        throw err
      })
  }
  return mermaidPromise
}

let rendering = false

async function renderMermaidBlocks() {
  if (typeof document === 'undefined' || rendering) return
  const blocks = Array.from(
    document.querySelectorAll('.vp-doc div.language-mermaid:not([data-mermaid-done])')
  )
  if (!blocks.length) return
  rendering = true
  for (const el of blocks) el.setAttribute('data-mermaid-done', 'pending')
  try {
    const mermaid = await loadMermaid()
    const isDark = document.documentElement.classList.contains('dark')
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'loose',
      theme: isDark ? 'dark' : 'default'
    })
    let seq = 0
    for (const el of blocks) {
      const codeEl = el.querySelector('pre code')
      if (!codeEl) continue
      const lines = codeEl.querySelectorAll('.line')
      const code = lines.length
        ? Array.from(lines).map((l) => l.textContent || '').join('\n')
        : codeEl.textContent || ''
      if (!code.trim()) continue
      try {
        const id = `mmd-${Date.now()}-${seq++}`
        const { svg } = await mermaid.render(id, code)
        // avoid duplicate wrapper if re-run
        el.setAttribute('data-mermaid-done', 'true')
        el.setAttribute('data-mermaid-source', code)
        const prev = el.previousElementSibling
        if (prev && prev.classList.contains('mermaid-diagram-card')) prev.remove()

        const wrap = document.createElement('div')
        wrap.className = 'mermaid-diagram-card'
        const body = document.createElement('div')
        body.className = 'mermaid-diagram-body'
        body.innerHTML = svg
        const tip = document.createElement('div')
        tip.className = 'mermaid-diagram-tip'
        tip.textContent = '提示：点击图表可在新标签页查看矢量原图；下方保留 Mermaid 源码，图表加载失败不影响阅读。'
        body.addEventListener('click', () => {
          const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' })
          const url = URL.createObjectURL(blob)
          window.open(url, '_blank')
          setTimeout(() => URL.revokeObjectURL(url), 60000)
        })
        wrap.appendChild(body)
        wrap.appendChild(tip)
        el.parentNode?.insertBefore(wrap, el)
      } catch (err) {
        console.warn('[mermaid] block render failed, fallback to code block', err)
      }
    }
  } catch (err) {
    console.warn('[mermaid] CDN unavailable, fallback to code blocks', err)
  } finally {
    rendering = false
  }
}

export default {
  extends: DefaultTheme,
  enhanceApp({ router }: EnhanceAppContext) {
    if (import.meta.env.SSR) return
    let timer: number | undefined
    const schedule = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        renderMermaidBlocks()
      }, 150)
    }
    // Re-run after route changes (VitePress 1.6 supports both hooks)
    ;(router as any).onAfterRouteChange = schedule
    ;(router as any).onAfterRouteChanged = schedule
    window.addEventListener('DOMContentLoaded', schedule)
    window.addEventListener('load', schedule)
    // Watch content mount and dark-mode toggle so SSR-hydrated content always gets enhanced
    const contentObserver = new MutationObserver(() => {
      schedule()
    })
    const htmlObserver = new MutationObserver(() => {
      document.querySelectorAll('.vp-doc div.language-mermaid[data-mermaid-done]').forEach((el) => {
        el.removeAttribute('data-mermaid-done')
      })
      schedule()
    })
    setTimeout(() => {
      schedule()
      contentObserver.observe(document.body, { childList: true, subtree: true })
      htmlObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    }, 0)
  }
}
