import assert from 'node:assert/strict'
import test from 'node:test'
import { destinationAt, displayOrder, edgeAt, GAP, groups, move, parseLayout, previewRows, step, validIds } from '../src/client/order.ts'

const tab = (id: string) => id === GAP ? null : { id, label: id }

test('one marker only, nonempty unique ids, no collisions with plugin names or missing titles', () => {
  for (const raw of [null, 'bad', '{}', 'null', '[]', '[null,null]', '[null,1]', '[null,{}]',
    '[null,{"id":""}]', '[null,{"id":2}]', '[{"id":"a"},null,{"id":"a"}]']) {
    assert.equal(parseLayout(raw), null, raw ?? 'empty')
  }
  assert.deepEqual(parseLayout('[{"id":"__proto__"},null,{"id":"gap","label":3}]'), [tab('__proto__'), null, tab('gap')])
  assert.deepEqual(parseLayout('[null]'), [null])
  assert.equal(validIds(['installed', 'installed']), false)
  assert.equal(validIds(['installed', '']), false)
  assert.equal(validIds(['installed', 'other-installed', 'gap']), true)
})

test('detaching one tab may preserve the visible order while changing its future position', () => {
  const ids = ['installed', 'favorites', 'board', 'search', 'dev']
  const start = ['search', 'installed', GAP, 'dev']
  const expected = ['search', 'installed', 'favorites', 'board', 'dev']
  assert.deepEqual(displayOrder(start.map(tab), ids), expected)
  const separate = move(start, 'favorites', step(start, 'favorites', null, -1))
  assert.deepEqual(displayOrder(separate.map(tab), ids), expected)
  assert.deepEqual(groups(separate.map(tab), ids).following, ['board'])
  assert.deepEqual(move(start, 'favorites', step(start, 'favorites', null, 1)), ['search', 'installed', GAP, 'favorites', 'dev'])
  const off = ['installed', 'search', 'dev']
  const moved = move(separate, GAP, 1).map(tab)
  assert.deepEqual(displayOrder(moved, off), ['search', 'installed', 'dev'])
  for (const pair of [['favorites', 'board'], ['board', 'favorites']]) {
    assert.deepEqual(displayOrder(moved, [...off, ...pair]), ['search', 'board', 'installed', 'favorites', 'dev'])
    const changed = move(groups(moved, off).outer, 'dev', 3)
    assert.deepEqual(displayOrder(changed.map(tab), [...off, ...pair]), ['search', 'board', 'installed', 'dev', 'favorites'])
  }
})

test('moving or crossing a group never snapshots its children, even with everything else offline', () => {
  const live = ['installed', 'a', 'b', 'c', 'd']
  const outer = ['a', GAP, 'missing', 'c']
  const after = move(outer, GAP, 3).map(tab)
  assert.deepEqual(displayOrder(after, live), ['a', 'c', 'installed', 'b', 'd'])
  assert.deepEqual(displayOrder(after, ['b', 'installed', 'd']), ['b', 'installed', 'd'])
  assert.deepEqual(displayOrder(after, [...live, 'missing']), ['a', 'missing', 'c', 'installed', 'b', 'd'])
  assert.deepEqual(displayOrder([null], live), live)
  assert.deepEqual(displayOrder([tab('missing'), null], []), [])
  assert.deepEqual(groups(move(outer, 'a', 3).map(tab), live).following, ['installed', 'b', 'd'])
})

test('keyboard and pointer select the same outer edges for each row and follower', () => {
  const outer = ['a', GAP, 'b', 'c']
  for (const id of [...outer, 'new']) {
    const source = outer.indexOf(id)
    for (let edge = 0; edge <= outer.length; edge++) {
      const destination = destinationAt(source, edge)
      const target = move(outer, id, destination)
      assert.equal(edgeAt(source, destination), source === destination ? null : edge)
      assert.equal(target[destination], id)
      assert.deepEqual(target.filter(key => key !== id), outer.filter(key => key !== id))
      assert.equal(new Set(target).size, target.length)
      assert.equal(target.filter(key => key === GAP).length, 1)
    }
    for (const invalid of [-1, 0.5, NaN, 5]) assert.equal(move(outer, id, invalid), outer)
  }
  assert.equal(move(outer, GAP, 1), outer)
  assert.equal(step(outer, 'c', null, 1), 3)
  assert.equal(step(outer, 'a', null, -1), 0)
  assert.equal(step(outer, 'new', 4, 1), 4)
})

test('the preview predicts each drop including the marker, followers and unavailable rows', () => {
  const live = ['installed', 'board', 'a', 'b', 'new']
  const outer = Object.freeze(['a', GAP, 'missing', 'b', 'installed'])
  const following = Object.freeze(['board', 'new'])
  const original = ['a', GAP, 'board', 'new', 'missing', 'b', 'installed']
  assert.deepEqual(previewRows(outer, following), original)
  for (const id of original) {
    for (const invalid of [null, -1, outer.length + 1]) {
      assert.deepEqual(previewRows(outer, following, id, invalid), original)
    }
    for (let edge = 0; edge <= outer.length; edge++) {
      const destination = destinationAt(outer.indexOf(id), edge)
      const projected = previewRows(outer, following, id, destination)
      assert.deepEqual([...projected].sort(), [...original].sort())
      const saved = move(outer, id, destination).map(tab)
      assert.deepEqual(projected.filter(key => live.includes(key)), displayOrder(saved, live))
      assert.equal(projected.indexOf(GAP), saved.indexOf(null))
    }
  }
  assert.deepEqual(previewRows(outer, following, 'board', 1), ['a', 'board', GAP, 'new', 'missing', 'b', 'installed'])
  assert.deepEqual(previewRows(['a', GAP], [], GAP, 0), [GAP, 'a'])
})
