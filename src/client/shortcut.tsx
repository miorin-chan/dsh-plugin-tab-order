import type { Context } from '@deepseek-ai/cordis'
import type { TranslateNS } from '@deepseek-ai/dsh-client-locale/client'
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ComponentType } from 'react'
import { createPortal } from 'react-dom'

// Keep the action beside the segmented control, outside its grid and roving tab stop.
const shortcutStyles = `
[data-plugin-header-part="tabs"]:has(> [data-order-action]) {
  --dto-action-width: 36px;
  scroll-padding-right: var(--dto-action-width);
}
[data-order-action] {
  display: grid; place-items: center end; flex: none; position: sticky; right: 0; z-index: 1;
  /* The first 4px stay clear for the focus ring of the tab next to it. */
  width: var(--dto-action-width); background: linear-gradient(to right, transparent 4px, var(--dsw-alias-bg-base) 4px); pointer-events: auto;
  -webkit-app-region: no-drag;
}
[data-order-open], [data-order-close] {
  display: grid; place-items: center; width: 30px; height: 30px; flex: none; border-radius: var(--dsw-radius-md, 8px);
  background: transparent; color: var(--dsw-alias-label-secondary); border: none; cursor: pointer; padding: 0;
  transition: color 120ms ease, background-color 120ms ease;
}
@media (hover: hover) {
  [data-order-open]:hover, [data-order-close]:hover {
    color: var(--dsw-alias-label-primary); background: var(--dsw-alias-interactive-bg-hover);
  }
}
[data-order-open]:active, [data-order-close]:active { background: var(--dsw-alias-interactive-bg-active); }
[data-order-tip] {
  position: fixed; z-index: 1100; pointer-events: none; padding: 3px 8px; max-width: 60vw;
  width: max-content; font-size: 13px; line-height: 20px; overflow-wrap: anywhere;
  border-radius: var(--dsw-radius-sm, 6px); background: var(--dsw-alias-tooltip-bg); color: var(--dsw-alias-tooltip-label);
  animation: dto-reveal 100ms ease-out 250ms both;
}
[data-order-open]:focus-visible, [data-order-close]:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: -2px;
}
[data-order-dialog] {
  box-sizing: border-box; padding: 0; margin: auto; inset: 0; width: min(520px, 100vw - 28px);
  max-width: none; max-height: calc(100dvh - 2 * max(18px, var(--dsh-frame-overlay-top, 24px)));
  pointer-events: auto; overflow: hidden; border: none; border-radius: var(--dsw-radius-panel, 16px);
  background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary);
  box-shadow: var(--dsw-elevation-prominent); -webkit-app-region: no-drag;
}
[data-order-dialog][open] { display: flex; flex-direction: column; animation: dto-appear 150ms ease-out; }
[data-order-dialog]::backdrop { background: var(--dsw-alias-bg-mask-1); backdrop-filter: var(--dsw-mask-blur); }
[data-order-dialog] header {
  display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 18px 18px 0 24px;
}
[data-order-dialog] h2 { font-size: 16px; line-height: 24px; font-weight: 500; margin: 0; overflow-wrap: anywhere; }
[data-order-dialog] [data-tab-order] { overflow: auto; overscroll-behavior: contain; padding: 0 24px 18px; }
[data-order-dialog] [data-tab-order] h3 { display: none; }
@keyframes dto-appear { from { opacity: 0; transform: translateY(4px); } }
@keyframes dto-reveal { from { opacity: 0; } }
@media (max-width: 440px) {
  [data-order-dialog] header { padding: 14px 12px 0 16px; }
  [data-order-dialog] [data-tab-order] { padding: 0 16px 14px; }
}
@media (pointer: coarse) {
  [data-order-open], [data-order-close] { width: 34px; height: 34px; }
}
@media (prefers-reduced-motion: reduce) {
  [data-order-dialog][open], [data-order-tip] { animation: none; }
  [data-order-open], [data-order-close] { transition: none; }
}
`

export function makeShortcut(locale: Context['locale'], t: TranslateNS<'dsh-plugin-tab-order'>, Editor: ComponentType) {
  const subscribe = (listener: () => void) => locale.subscribe(listener)
  const revision = () => locale.getSnapshot().revision
  const common = locale.bind('common')

  return function Shortcut({ viewport }: { viewport: HTMLElement }) {
    useSyncExternalStore(subscribe, revision)
    const [open, setOpen] = useState(false)
    const [hint, setHint] = useState<DOMRect | null>(null)
    const dialog = useRef<HTMLDialogElement>(null)
    const title = t('title')
    useEffect(() => {
      if (!hint) return
      const hide = () => setHint(null)
      window.addEventListener('scroll', hide, true)
      window.addEventListener('resize', hide)
      return () => {
        window.removeEventListener('scroll', hide, true)
        window.removeEventListener('resize', hide)
      }
    }, [hint])
    function close() {
      // Native focus restoration requires the dialog to still be connected.
      dialog.current?.close()
      setOpen(false)
    }
    useLayoutEffect(() => {
      const node = dialog.current
      if (!open || !node) return
      // The browser owns the focus boundary, background inertness and return focus.
      node.showModal()
      return () => node.close()
    }, [open])

    return <>
      <style>{shortcutStyles}</style>
      {createPortal(<span data-order-action="">
        <button type="button" data-order-open="" aria-label={title} aria-haspopup="dialog"
          onPointerEnter={event => { if (event.pointerType === 'mouse') setHint(event.currentTarget.getBoundingClientRect()) }}
          onPointerLeave={() => setHint(null)} onBlur={() => setHint(null)}
          onFocus={event => { if (event.currentTarget.matches(':focus-visible')) setHint(event.currentTarget.getBoundingClientRect()) }}
          onKeyDown={event => { if (event.key === 'Escape') setHint(null) }}
          aria-expanded={open} onClick={event => {
            event.currentTarget.focus({ preventScroll: true })
            setHint(null)
            setOpen(true)
          }}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor"
            strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M2 5h11.5L10.75 2.25M14 11H2.5l2.75 2.75" />
          </svg>
        </button>
      </span>, viewport)}
      {hint && !open && <span data-order-tip="" role="tooltip"
        style={{ top: hint.bottom + 7, right: Math.max(8, window.innerWidth - hint.right) }}>{title}</span>}
      {open && <dialog ref={dialog} data-order-dialog="" role="dialog" aria-modal="true" aria-label={title}
        onCancel={event => { event.preventDefault(); close() }}
        onClick={event => { if (event.target === event.currentTarget) close() }}>
        <header>
          <h2>{title}</h2>
          <button type="button" data-order-close="" aria-label={common('close')} onClick={close}>
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" stroke="currentColor"
              fill="none" strokeWidth="1.4" strokeLinecap="round"><path d="m4 4 8 8m0-8-8 8" /></svg>
          </button>
        </header>
        <Editor />
      </dialog>}
    </>
  }
}
