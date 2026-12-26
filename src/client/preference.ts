import {
  createPreferenceField,
  type PreferenceCodec,
  type PreferenceStorageLike,
} from '@miorin/dsh-client-preferences/storage'
import { parseLayout, type Layout } from './order.js'

export const key = '@miorin/dsh-plugin-tab-order/layout'

const layoutCodec: PreferenceCodec<Layout | null> = {
  parse: parseLayout,
  format: next => (next === null ? null : JSON.stringify(next)),
  equals: (left, right) => Object.is(left, right) || JSON.stringify(left) === JSON.stringify(right),
}

/** The editor and the overlay are separate slot trees, but must commit atomically. */
export function preferences(getStorage: () => PreferenceStorageLike | undefined) {
  const field = createPreferenceField<Layout | null>({
    key,
    codec: layoutCodec,
    storage: getStorage,
    onWriteFailure: 'keep',
    listenStorage: false,
  })
  return {
    getSnapshot: field.getSnapshot,
    subscribe: field.subscribe,
    onStorage(event: StorageEvent) {
      if (event.key === key || event.key === null) field.sync()
    },
    save: field.set,
    sync: field.sync,
  }
}

export type Preferences = ReturnType<typeof preferences>
