import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import { watchStorageKeys } from '@miorin/dsh-client-preferences/storage'
import { useMemo, useSyncExternalStore } from 'react'
import { LABELS } from './labels.js'
import { displayOrder } from './order.js'
import { key, preferences } from './preference.js'
import { makeSettings } from './settings.js'
import { makeShortcut } from './shortcut.js'
import { defaultTabOrder, registerTabOrder } from './tab-order.js'

const NS = 'dsh-plugin-tab-order'
declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap {
    'dsh-plugin-tab-order': keyof typeof LABELS.en
  }
}

export const inject = ['locale', 'slots']

export function apply(ctx: Context): void {
  const store = preferences(() => window.localStorage)
  ctx.effect(() => ctx.locale.register(NS, LABELS), `${NS}: dictionaries`)
  const t = ctx.locale.bind(NS)
  const { Settings, Editor } = makeSettings(ctx, store, t)
  ctx.effect(() => watchStorageKeys([key], () => store.sync()), `${NS}: storage`)
  ctx.effect(() => ctx.slots.inject('plugins.bundle.config', () => ctx.slots.register({
    name: 'plugins.bundle.config', key: `@miorin/${NS}`,
  }, Settings)), `${NS}: settings`)

  // Lowest priority wins the single overlay cell. Unloading promotes the default adapter.
  ctx.effect(() => registerTabOrder(ctx.slots, -2000, function useArrange() {
    const layout = useSyncExternalStore(store.subscribe, store.getSnapshot)
    return useMemo(() => layout ? (ids: string[]) => displayOrder(layout, ids) : defaultTabOrder, [layout])
  }, makeShortcut(ctx.locale, t, Editor)), `${NS}: tab strip`)
}
