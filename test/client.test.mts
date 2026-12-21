import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import test from 'node:test'
import { createElement } from 'react'
import { act, create } from 'react-test-renderer'

const load = createRequire(import.meta.url)
const ns = 'dsh-plugin-tab-order'
const key = `@miorin/${ns}/layout`
let registration
globalThis.IS_REACT_ACT_ENVIRONMENT = true
globalThis.window = Object.assign(new EventTarget(), { __ModuleLoader__: { load(entry) { registration = entry } } })
await import('../client.js')
assert.equal(registration.id, `@miorin/${ns}`)
const plugin = registration.factory(name => {
  assert.ok(['react', 'react/jsx-runtime', 'react-dom'].includes(name), `unexpected external ${name}`)
  return load(name)
})

function setup(t, initial: string | null = null) {
  globalThis.window = new EventTarget()
  const effects = [], listeners = new Set<() => void>()
  const slots = new Map(), dictionaries = new Map()
  let raw = initial, writes = 0, blocked = false, revision = 0, locale = 'zh'
  let tabs = ['first', 'last']
  const subscribe = notify => { listeners.add(notify); return () => listeners.delete(notify) }
  const on = t.mock.method(window, 'addEventListener')
  const off = t.mock.method(window, 'removeEventListener')
  function put(name, value) {
    assert.equal(name, key)
    if (blocked) throw new Error('quota exceeded')
    writes++
    raw = value
  }
  window.localStorage = { getItem: name => { assert.equal(name, key); return raw }, setItem: put, removeItem: name => put(name, null) }
  const ctx = {
    effect(install) { effects.push(install()) },
    slots: {
      getVersion: () => revision, subscribe: (name, notify) => subscribe(notify),
      entries(name) {
        assert.equal(name, 'plugins.tab')
        return tabs.map(id => ({ options: { id, label: () => `${id}-${locale}` } }))
      },
      inject(name, install) { return install() },
      register(options, component) {
        assert.ok(!slots.has(options.name))
        slots.set(options.name, { options, component })
        return () => slots.delete(options.name)
      },
    },
    locale: {
      getSnapshot: () => ({ revision }), subscribe,
      register(name, labels) { dictionaries.set(name, labels); return () => dictionaries.delete(name) },
      bind: name => (id, params) => name === ns
        ? dictionaries.get(ns)[locale][id].replace(/\{(\w+)\}/g, (_, param) => params[param]) : `installed-${locale}`,
    },
  }
  plugin.apply(ctx)
  const editor = slots.get('plugins.bundle.config'), overlay = slots.get('shell.overlay')
  assert.equal(editor.options.key, `@miorin/${ns}`)
  assert.equal(overlay.options.id, 'miorin.plugin-tab-order')
  assert.ok(overlay.options.priority < -1100)
  const labels = dictionaries.get(ns)
  assert.equal(Object.keys(labels).length, 8)
  for (const dictionary of Object.values(labels)) {
    assert.deepEqual(Object.keys(dictionary).sort(), Object.keys(labels.en).sort())
    for (const [id, text] of Object.entries(dictionary)) {
      assert.deepEqual(text.match(/\{\w+\}/g)?.sort(), labels.en[id].match(/\{\w+\}/g)?.sort())
    }
  }
  let tree, strip
  t.after(async () => {
    await act(async () => { tree?.unmount(); strip?.unmount() })
    for (const dispose of effects.reverse()) dispose()
    assert.equal(slots.size + dictionaries.size + listeners.size, 0)
    const released = new Map(off.mock.calls.map(({ arguments: [name, fn, capture] }) => [fn, [name, capture]]))
    assert.equal(off.mock.callCount(), on.mock.callCount())
    for (const { arguments: [name, fn, capture] } of on.mock.calls) {
      assert.deepEqual(released.get(fn), [name, capture])
      released.delete(fn)
    }
    assert.equal(released.size, 0)
    delete globalThis.document
    delete globalThis.CSS
    delete window.localStorage
  })
  const row = id => tree.root.findByProps({ 'data-order-id': id })
  const handle = id => row(id).findByProps({ 'data-order-handle': '' })
  return {
    async open() {
      await act(async () => { tree = create(createElement(editor.component, { view: 'summary' })) })
      assert.equal(tree.toJSON(), null)
      await act(async () => tree.update(createElement(editor.component, { view: 'page' })))
    },
    async showStrip() {
      globalThis.CSS = { supports: () => true, escape: text => text }
      globalThis.document = Object.assign(new EventTarget(), { querySelector: () => null })
      await act(async () => { strip = create(createElement(overlay.component, { usePanelInfo: fn => fn({ activePanelId: 'plugins' }) })) })
    },
    css: () => strip.toJSON()?.children.join('') ?? '',
    writes: () => writes, value: () => raw, block(value) { blocked = value },
    alert: () => tree.root.findAllByProps({ role: 'alert' })[0]?.children[0],
    ids: () => tree.root.findAll(node => node.props['data-order-id'] !== undefined).map(item => item.props['data-order-id']),
    row, handle,
    status: () => tree.root.findByProps({ role: 'status' }).children.join(''),
    count: () => tree.root.findAllByProps({ className: 'dto-count' })[0]?.children[0],
    reset: () => act(async () => tree.root.findByProps({ 'data-order-reset': '' }).props.onClick()),
    follow: id => act(async () => row(id).findByProps({ 'data-order-follow': '' }).props.onClick()),
    async press(id, ...keys) {
      for (const key of keys) await act(async () => handle(id).props.onKeyDown({ key, nativeEvent: {}, preventDefault() {}, stopPropagation() {} }))
    },
    change: (next, lang = locale) => act(async () => {
      tabs = next; locale = lang; revision++
      for (const listener of listeners) listener()
    }),
    external: value => act(async () => {
      raw = value
      window.dispatchEvent(Object.assign(new Event('storage'), { key }))
    }),
  }
}

test('Universe leads by default and after reset, while a manual order survives reloads', async t => {
  const ui = setup(t)
  const universe = 'dsh-atlas-universe', modules = 'dsh-atlas-atlas', dev = 'dsh-atlas-dev'
  await ui.change([universe, modules, dev, 'discover'])
  await ui.open()
  await ui.showStrip()
  const defaults = [universe, modules, dev, 'installed', 'discover', '']
  assert.deepEqual(ui.ids(), defaults)
  assert.ok(ui.css().includes(':nth-child(3) { order: 0;'))
  assert.equal(ui.writes(), 0)
  await ui.press(universe, ' ', 'ArrowDown', 'Enter')
  await ui.change([modules, dev, 'discover'])
  await ui.change([universe, modules, dev, 'discover'])
  assert.deepEqual(ui.ids(), [modules, universe, dev, 'installed', 'discover', ''])
  assert.ok(ui.css().includes(':nth-child(3) { order: 1;'))
  await ui.reset()
  assert.deepEqual(ui.ids(), defaults)
  assert.equal(ui.value(), null)
})

test('the standalone editor and strip agree without an Atlas tab, including a label change and two returns', async t => {
  const ui = setup(t)
  await ui.open()
  await ui.showStrip()
  assert.equal(ui.css(), '')
  assert.deepEqual(ui.ids(), ['installed', 'first', 'last', ''])
  await ui.press('', ' ', 'ArrowUp')
  assert.equal(ui.value(), null)
  await ui.press('', 'Enter')
  await ui.change(['new', 'board', 'first', 'last'])
  assert.deepEqual(ui.ids(), ['installed', 'first', '', 'new', 'board', 'last'])
  await ui.press('new', ' ', 'ArrowUp', ' ')
  assert.equal(ui.row('new').props['data-following'], undefined)
  assert.equal(ui.row('board').props['data-following'], true)
  assert.ok(ui.css().includes(':nth-child(3) { order: 2;'))
  await ui.change(['first', 'last'], 'en')
  assert.equal(ui.row('new').props['data-unavailable'], true)
  assert.ok(ui.handle('first').props['aria-label'].includes('first-en'))
  assert.equal(ui.writes(), 2)
  await ui.press('', ' ', 'ArrowUp', 'ArrowUp', 'ArrowUp', ' ')
  await ui.press('new', ' ', 'ArrowDown', ' ')
  await ui.change(['board', 'first', 'last', 'new'])
  assert.deepEqual(ui.ids(), ['', 'board', 'installed', 'first', 'last', 'new'])
  assert.ok(ui.css().includes(':nth-child(3) { order: 0;'))
  await ui.change(['first', 'last'])
  await ui.follow('new')
  await ui.change(['new', 'board', 'first', 'last'])
  assert.deepEqual(ui.ids(), ['', 'new', 'board', 'installed', 'first', 'last'])
  assert.equal(ui.row('new').props['data-following'], true)
  await ui.reset()
  assert.equal(ui.value(), null)
  assert.equal(ui.css(), '')
})

test('no writes for no-op, cancelled, invalidated or failed gestures, with retry after failure', async t => {
  const ui = setup(t)
  await ui.open()
  await ui.press('first', ' ', ' ')
  await ui.press('last', ' ', 'ArrowUp')
  await act(async () => { window.dispatchEvent(Object.assign(new Event('keydown'), { key: 'Escape' })) })
  assert.equal(ui.handle('last').props['aria-pressed'], false)
  await ui.press('first', ' ', 'ArrowUp')
  await ui.change(['last', 'first'])
  assert.match(ui.alert(), /已取消/)
  ui.block(true)
  await ui.press('first', ' ', 'ArrowUp', ' ')
  assert.match(ui.alert(), /无法保存/)
  assert.deepEqual(ui.ids(), ['installed', 'last', 'first', ''])
  assert.equal(ui.writes(), 0)
  ui.block(false)
  await ui.press('first', ' ', 'ArrowUp', ' ')
  assert.equal(ui.alert(), undefined)
  const saved = ui.value()
  ui.block(true)
  await ui.reset()
  assert.match(ui.alert(), /无法保存/)
  assert.equal(ui.value(), saved)
  assert.deepEqual(ui.ids(), ['installed', 'first', 'last', ''])
  assert.equal(ui.writes(), 1)
})

test('bad storage, changed slots and conflicts do not destroy preferences or install a stale order', async t => {
  const ui = setup(t, 'truncated')
  await ui.open()
  await ui.showStrip()
  assert.equal(ui.css(), '')
  await ui.external('[null,{"id":"installed"}]')
  assert.ok(ui.css().includes(':nth-child(2) { order: 2;'))
  await ui.change(['installed', 'first'])
  assert.match(ui.alert(), /ID/)
  assert.equal(ui.css(), '')
  await ui.change(['last'])
  assert.ok(ui.css().includes(':nth-child(2) { order: 1;'))
  await ui.external(null)
  assert.equal(ui.css(), '')
  assert.equal(ui.writes(), 0)
})

test('keyboard preview detaches the last child, counts visible rows and restores the group on Escape', async t => {
  const ui = setup(t, '[null,{"id":"installed","label":"Installed"}]')
  await ui.open()
  assert.equal(ui.count(), '2')
  await ui.press('last', ' ', 'ArrowDown')
  assert.equal(ui.count(), '1')
  assert.equal(ui.row('last').props['data-following'], undefined)
  assert.equal(ui.row('first').props['data-group-end'], true)
  assert.match(ui.status(), /第 3 位/)
  await act(async () => { window.dispatchEvent(Object.assign(new Event('keydown'), { key: 'Escape' })) })
  assert.equal(ui.row('last').props['data-group-end'], true)
  assert.equal(ui.count(), '2')
  assert.equal(ui.writes(), 0)
  await ui.press('last', ' ', 'ArrowDown', 'Enter')
  assert.match(ui.status(), /第 3 位/)
  await ui.press('first', ' ', 'ArrowUp')
  assert.equal(ui.count(), undefined)
  assert.equal(ui.row('first').props['data-group-end'], undefined)
  await ui.press('first', 'Enter')
  assert.deepEqual(ui.ids(), ['first', '', 'last', 'installed'])
  assert.equal(ui.writes(), 2)
})
