import { destinationAt } from './order.js'

/** A block contains one outer row and, for the gap only, all its children. */
export function hitTest(list: HTMLElement, source: number, x: number, y: number): number | null {
  const bounds = list.getBoundingClientRect()
  if (x < bounds.left || x > bounds.right || y < bounds.top - 14 || y > bounds.bottom + 14) return null
  if (source < 0) {
    // A click or return to the same row must never detach the last child.
    const row = list.querySelector('[data-picked]')?.getBoundingClientRect()
    if (row && y >= row.top && y < row.bottom) return null
  }
  const blocks = list.children
  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i]
    const box = block.getBoundingClientRect()
    if (y > box.bottom) continue
    const first = block.firstElementChild!.getBoundingClientRect()
    const last = block.lastElementChild!.getBoundingClientRect()
    if (y <= first.top + first.height / 2) return destinationAt(source, i)
    if (y >= last.top + last.height / 2) return destinationAt(source, i + 1)
    return null // No insertion points inside the group.
  }
  return destinationAt(source, blocks.length)
}

/** Only the drag handle owns the touch gesture. Scroll the nearest overflowing pane at its edges. */
export function autoScroll(list: HTMLElement, y: number, refresh: () => void): () => void {
  let pane = list.parentElement
  while (pane && !(pane.scrollHeight > pane.clientHeight && /auto|scroll/.test(getComputedStyle(pane).overflowY))) {
    pane = pane.parentElement
  }
  if (!pane) return () => {}
  const container = pane
  const rect = container.getBoundingClientRect()
  const dy = y < rect.top + 32 ? -8 : y > rect.bottom - 32 ? 8 : 0
  if (!dy) return () => {}
  function tick() {
    const before = container.scrollTop
    container.scrollTop += dy
    if (container.scrollTop !== before) {
      refresh()
      frame = requestAnimationFrame(tick)
    }
  }
  let frame = requestAnimationFrame(tick)
  return () => cancelAnimationFrame(frame)
}
