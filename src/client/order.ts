export interface Tab {
  readonly id: string
  readonly label: string
}

// Only independent tabs are persisted. A single null marks the whole group.
export type Layout = readonly (Tab | null)[]
export const GAP = '' // DSH requires a nonempty list entry id.

export function validIds(ids: readonly string[]): boolean {
  return ids.every(id => typeof id === 'string' && id.length > 0) && new Set(ids).size === ids.length
}

export function parseLayout(raw: string | null): Layout | null {
  if (raw === null) return null
  let values: unknown
  try { values = JSON.parse(raw) } catch { return null }
  if (!Array.isArray(values) || values.filter(item => item === null).length !== 1) return null
  const result: (Tab | null)[] = []
  const ids = new Set<string>()
  for (const item of values) {
    if (item === null) {
      result.push(null)
      continue
    }
    if (typeof item?.id !== 'string' || !item.id || ids.has(item.id)) return null
    ids.add(item.id)
    result.push({ id: item.id, label: typeof item.label === 'string' && item.label ? item.label : item.id })
  }
  return result
}

/** Keep unavailable rows in the editor. Filter them only at the native tab strip. */
export function groups(layout: Layout, live: readonly string[]) {
  const outer = layout.map(item => item?.id ?? GAP)
  const placed = new Set(outer)
  const following = live.filter(id => !placed.has(id))
  return { outer, following }
}

export function displayOrder(layout: Layout, live: readonly string[]): string[] {
  const { outer, following } = groups(layout, live)
  const present = new Set(live)
  return outer.flatMap(id => id === GAP ? following : present.has(id) ? [id] : [])
}

/** The destination is the final outer index, counted with the moving row removed. */
export function move(outer: readonly string[], id: string, destination: number): readonly string[] {
  const rest = outer.filter(key => key !== id)
  if (!Number.isInteger(destination) || destination < 0 || destination > rest.length || outer.indexOf(id) === destination) return outer
  return [...rest.slice(0, destination), id, ...rest.slice(destination)]
}

/** Flatten the proposed list without reparenting the handle that owns pointer capture. */
export function previewRows(outer: readonly string[], following: readonly string[], id?: string, destination?: number | null) {
  const proposed = id !== undefined && destination != null ? move(outer, id, destination) : outer
  const children = proposed !== outer && id !== GAP ? following.filter(item => item !== id) : following
  return proposed.flatMap(item => item === GAP ? [GAP, ...children] : [item])
}

export function step(outer: readonly string[], id: string, destination: number | null, direction: -1 | 1): number {
  const source = outer.indexOf(id)
  if (source < 0 && destination === null) return outer.indexOf(GAP) + (direction === 1 ? 1 : 0)
  const last = source < 0 ? outer.length : outer.length - 1
  return Math.max(0, Math.min(last, (destination ?? source) + direction))
}

/** Translate an insertion edge on the unmoved list into a final row index and back. */
export function destinationAt(source: number, edge: number): number {
  return source >= 0 && source < edge ? edge - 1 : edge
}

export function edgeAt(source: number, destination: number | null): number | null {
  if (destination === null || destination === source) return null
  return source >= 0 && source < destination ? destination + 1 : destination
}
