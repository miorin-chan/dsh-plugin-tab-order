import { parseLayout, type Layout } from './order.js'

export const key = '@miorin/dsh-plugin-tab-order/layout'

/** The editor and the overlay are separate slot trees, but must commit atomically. */
export function preferences(getStorage: () => Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>) {
  const listeners = new Set<() => void>()
  function read() {
    try { return parseLayout(getStorage().getItem(key)) } catch { return null }
  }
  let current = read()
  function update(next: Layout | null) {
    current = next
    for (const listener of listeners) listener()
  }
  return {
    getSnapshot: () => current,
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
    onStorage(event: StorageEvent) {
      if (event.key === key || event.key === null) update(read())
    },
    save(next: Layout | null): boolean {
      try {
        if (next === null) getStorage().removeItem(key)
        else getStorage().setItem(key, JSON.stringify(next))
      } catch { return false }
      update(next)
      return true
    },
  }
}

export type Preferences = ReturnType<typeof preferences>
