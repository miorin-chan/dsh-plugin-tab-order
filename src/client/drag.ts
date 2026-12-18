import { destinationAt } from './order.js'

// Keep row boxes and hit targets in their original coordinates. Only the inner
// faces slide, so crossing an animated neighbour cannot reverse the move.
export function placeRows(list: HTMLElement, order: readonly string[]) {
  const rows = new Map([...list.querySelectorAll<HTMLElement>('[data-order-id]')].map(row => {
    const { top, height } = row.getBoundingClientRect()
    return [row.dataset.orderId!, { row, top, height }]
  }))
  let y = list.getBoundingClientRect().top
  for (const id of order) {
    const item = rows.get(id)
    if (!item) continue
    item.row.style.setProperty('--dto-shift', `${y - item.top}px`)
    y += item.height
  }
}

/** The floating label stays in the editor, even when its scroll pane moves. */
export function followPointer(list: HTMLElement, preview: HTMLElement, x: number, y: number) {
  const rect = list.getBoundingClientRect()
  const height = preview.offsetHeight
  const left = Math.max(0, Math.min(x - rect.left - 17, rect.width - preview.offsetWidth))
  let top = Math.max(0, Math.min(y - rect.top - height / 2, rect.height - height))
  // At a valid boundary, settle inside the reserved space instead of covering
  // the adjacent row. Moving across a tall group still follows the pointer.
  const row = list.querySelector<HTMLElement>('[data-drop]')?.parentElement
  if (row) {
    const box = row.getBoundingClientRect()
    const start = box.top + parseFloat(row.style.getPropertyValue('--dto-shift')) - rect.top
    const end = start + box.height
    const settled = Math.max(start + 3, Math.min(top, end - height - 2))
    // Gradually release the label as the pointer approaches the next row's midpoint.
    const outside = Math.max(start - (y - rect.top), y - rect.top - end, 0)
    top += (settled - top) * Math.max(0, 1 - outside / (height / 2))
  }
  preview.style.transform = `translate3d(${left}px, ${top}px, 0)`
}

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
