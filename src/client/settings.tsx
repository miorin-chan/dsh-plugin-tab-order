import type { Context } from '@deepseek-ai/cordis'
import type { TranslateNS } from '@deepseek-ai/dsh-client-locale/client'
import type { PluginConfigViewProps } from '@deepseek-ai/dsh-client-ui-plugin-manager/client'
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore,
  type KeyboardEvent, type PointerEvent } from 'react'
import { autoScroll, hitTest } from './drag.js'
import { edgeAt, GAP, groups, move, step, validIds, type Layout, type Tab } from './order.js'
import type { Preferences } from './preference.js'
import { styles } from './styles.js'
import { defaultTabOrder } from './tab-order.js'

type Translate = TranslateNS<'dsh-plugin-tab-order'>
interface Drag {
  id: string
  destination: number | null
  pointer?: { id: number; startY: number; x: number; y: number; moving: boolean }
}

function Grip() {
  return <svg viewBox="0 0 16 20" width="16" height="20" aria-hidden="true" fill="currentColor">
    {[5, 10, 15].map(y => <g key={y}><circle cx="5.5" cy={y} r="1.4" /><circle cx="10.5" cy={y} r="1.4" /></g>)}
  </svg>
}

function editor(layout: Layout | null, tabs: readonly Tab[], remembered: ReadonlyMap<string, string>) {
  const ids = tabs.map(tab => tab.id)
  const live = new Map(tabs.map(tab => [tab.id, tab.label]))
  const { outer, following } = layout ? groups(layout, ids) : { outer: [...defaultTabOrder(ids), GAP], following: [] }
  const labels = new Map(live)
  for (const item of layout ?? []) {
    if (item && !live.has(item.id)) labels.set(item.id, remembered.get(item.id) ?? item.label)
  }
  const names = new Set<string>()
  const ambiguous = new Set<string>()
  for (const label of labels.values()) {
    if (names.has(label)) ambiguous.add(label)
    names.add(label)
  }
  return { outer, following, labels, ambiguous, live, valid: validIds(ids) }
}

export function makeSettings({ locale, slots }: Context, store: Preferences, t: Translate) {
  const subscribe = (listener: () => void) => slots.subscribe('plugins.tab', listener)
  const version = () => slots.getVersion('plugins.tab')
  const language = (listener: () => void) => locale.subscribe(listener)
  const localeVersion = () => locale.getSnapshot().revision
  const plugins = locale.bind('pluginManager')
  const remembered = new Map<string, string>()

  function Editor() {
    const revision = useSyncExternalStore(subscribe, version)
    const languageRevision = useSyncExternalStore(language, localeVersion)
    const layout = useSyncExternalStore(store.subscribe, store.getSnapshot)
    const view = useMemo(() => editor(layout, [
      { id: 'installed', label: plugins('installedTab') },
      ...slots.entries('plugins.tab').map(({ options }) => {
        const id = options.id ?? ''
        const label = typeof options.label === 'function' ? options.label() : options.label
        return { id, label: label || id }
      }),
    ], remembered), [layout, revision, languageRevision])
    const { outer, following, labels, ambiguous, live, valid } = view
    const help = useId()
    const list = useRef<HTMLDivElement>(null)
    const focus = useRef<string | null>(null)
    const [feedback, setFeedback] = useState('')
    const [announcement, announce] = useState('')
    const [drag, setDrag] = useState<Drag | null>(null)
    const source = drag ? outer.indexOf(drag.id) : -1
    const edge = drag ? edgeAt(source, drag.destination) : null

    function name(id: string) {
      if (id === GAP) return t('gap')
      const label = labels.get(id) ?? id
      return ambiguous.has(label) ? `${label} (${id})` : label
    }

    useLayoutEffect(() => {
      for (const id of remembered.keys()) if (!outer.includes(id)) remembered.delete(id)
      for (const id of outer) if (live.has(id)) remembered.set(id, live.get(id)!)
      if (focus.current !== null) {
        const row = [...list.current?.querySelectorAll<HTMLElement>('[data-order-id]') ?? []]
          .find(node => node.dataset.orderId === focus.current)
        row?.querySelector('button')?.focus()
        focus.current = null
      }
      if (drag) {
        setDrag(null)
        setFeedback(t('changed'))
      }
    }, [view])

    function cancel() {
      setDrag(null)
      announce(t('cancelled'))
    }

    useEffect(() => {
      if (!drag) return
      function escape(event: globalThis.KeyboardEvent) {
        if (event.key !== 'Escape') return
        event.preventDefault()
        event.stopPropagation()
        cancel()
      }
      window.addEventListener('keydown', escape, true)
      window.addEventListener('blur', cancel)
      return () => {
        window.removeEventListener('keydown', escape, true)
        window.removeEventListener('blur', cancel)
      }
    }, [!!drag])

    useEffect(() => {
      const node = list.current
      const pointer = drag?.pointer
      if (!node || !pointer?.moving) return
      return autoScroll(node, pointer.y, () => {
        const destination = hitTest(node, source, pointer.x, pointer.y)
        setDrag(current => current?.pointer === pointer && current.destination !== destination ? { ...current, destination } : current)
      })
    }, [drag?.pointer, source])

    useLayoutEffect(() => {
      if (edge !== null && !drag?.pointer) {
        list.current?.querySelector('[data-drop]')?.scrollIntoView({ block: 'nearest' })
      }
    }, [edge])

    function commit(next: readonly string[] | null, id: string | null) {
      setDrag(null)
      if (version() !== revision || layout !== store.getSnapshot()) return setFeedback(t('changed'))
      const changed = next?.map(key => key === GAP ? null : { id: key, label: labels.get(key) ?? key }) ?? null
      if (!store.save(changed)) return setFeedback(t('failed'))
      setFeedback('')
      focus.current = id === null ? GAP : live.has(id) || next?.includes(id) ? id : GAP
      if (next === null || id === null) return announce(t('restored'))
      const tab = name(id)
      if (!next.includes(id)) {
        const group = [...live.keys()].filter(key => !next.includes(key))
        const index = group.indexOf(id)
        const position = index < 0 ? '' : t('position', { tab, n: next.indexOf(GAP) + index + 2 })
        return announce(`${position} ${t('following', { tab })}`)
      }
      const position = t('position', { tab, n: next.indexOf(id) + 1 })
      announce(id === GAP ? position : `${position} ${t('fixed', { tab })}`)
    }

    function drop(id: string, destination: number | null) {
      if (destination === null) return cancel()
      const next = move(outer, id, destination)
      if (next === outer) return cancel()
      commit(next, id)
    }

    function keyDown(event: KeyboardEvent<HTMLButtonElement>, id: string) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.nativeEvent.isComposing || drag?.pointer) return
      const confirm = event.key === ' ' || event.key === 'Enter'
      const arrow = event.key === 'ArrowUp' || event.key === 'ArrowDown'
      if (!confirm && !(drag && arrow)) return
      event.preventDefault()
      event.stopPropagation()
      if (confirm && event.repeat) return
      const tab = name(id)
      if (!drag) {
        setFeedback('')
        setDrag({ id, destination: null })
        announce(t('picked', { tab }))
      } else if (confirm) {
        drop(id, drag.destination)
      } else {
        const destination = step(outer, id, drag.destination, event.key === 'ArrowUp' ? -1 : 1)
        setDrag({ id, destination })
        announce(t('position', { tab, n: destination + 1 }))
      }
    }

    function pointerDown(event: PointerEvent<HTMLButtonElement>, id: string) {
      if (drag || !event.isPrimary || event.button !== 0) return
      event.preventDefault()
      event.currentTarget.focus({ preventScroll: true })
      event.currentTarget.setPointerCapture(event.pointerId)
      setFeedback('')
      setDrag({ id, destination: null, pointer: {
        id: event.pointerId, startY: event.clientY, x: event.clientX, y: event.clientY, moving: false,
      } })
      announce(t('picked', { tab: name(id) }))
    }

    function pointerMove(event: PointerEvent<HTMLButtonElement>, end: boolean) {
      if (drag?.pointer?.id !== event.pointerId || !list.current) return
      const { clientX: x, clientY: y } = event
      if (!drag.pointer.moving && Math.abs(y - drag.pointer.startY) < 5) {
        if (end) cancel()
        return
      }
      const destination = hitTest(list.current, source, x, y)
      if (end) drop(drag.id, destination)
      else setDrag({ ...drag, destination, pointer: { ...drag.pointer, x, y, moving: true } })
    }

    function row(id: string, child = false) {
      const gap = id === GAP
      const missing = !gap && !live.has(id)
      const tab = name(id)
      const label = labels.get(id)
      const picked = drag?.id === id
      const status = `${help}-${child ? 'child' : 'row'}-${(child ? following : outer).indexOf(id)}`
      return <div key={id} data-order-id={id} data-following={child || undefined}
        data-unavailable={missing || undefined} data-picked={picked || undefined}>
        <button type="button" data-order-handle="" aria-label={t('handle', { tab })} aria-describedby={`${status} ${help}`}
          aria-pressed={picked} onKeyDown={event => keyDown(event, id)} onPointerDown={event => pointerDown(event, id)}
          onPointerMove={event => pointerMove(event, false)} onPointerUp={event => pointerMove(event, true)}
          onPointerCancel={event => { if (picked && drag?.pointer?.id === event.pointerId) cancel() }}
          onLostPointerCapture={() => { if (picked && drag?.pointer) cancel() }} onBlur={() => { if (picked) cancel() }}>
          <Grip />
        </button>
        <span id={status} className="dto-sr">
          {missing && t('unavailable')} {layout && !gap && t(child ? 'following' : 'fixed', { tab })}
        </span>
        <div className="dto-name">
          {gap ? t('gap') : label}
          {label && ambiguous.has(label) && <small>{id}</small>}
          {missing && <small>{t('unavailable')}</small>}
        </div>
        {layout && !gap && !child && <button type="button" data-order-follow="" disabled={!!drag}
          aria-label={`${t('follow')} · ${tab}`} onClick={() => commit(outer.filter(key => key !== id), id)}>
          {t('follow')}
        </button>}
      </div>
    }

    return <section data-tab-order="" aria-label={t('title')}>
      <style>{styles}</style>
      <div className="dto-tools">
        <div><h3>{t('title')}</h3><p className="dto-hint">{t('help')}</p><p className="dto-keys" id={help}>{t('keys')}</p></div>
        <button type="button" data-order-reset="" disabled={!layout || !!drag} onClick={() => commit(null, null)}>{t('reset')}</button>
      </div>
      <span className="dto-sr" role="status" aria-atomic="true">{announcement}</span>
      {(!valid || feedback) && <p role="alert">{valid ? feedback : t('invalid')}</p>}
      {valid && <div ref={list} className="dto-list">
        {outer.map((id, index) => <div key={id} className="dto-block"
          data-drop={edge === index ? 'before' : edge === outer.length && index === edge - 1 ? 'after' : undefined}>
          {row(id)}
          {id === GAP && following.map(item => row(item, true))}
        </div>)}
      </div>}
    </section>
  }
  return function Settings({ view }: PluginConfigViewProps) {
    return view === 'page' ? <Editor /> : null
  }
}
