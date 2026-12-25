import assert from 'node:assert/strict'
import test from 'node:test'
import { lensScaleForSize, sampleLens } from '../src/nav-lens.js'

test('lens map is neutral outside the pill and strongest near the rim', () => {
  const width = 72
  const height = 32
  const outside = sampleLens(-4, 16, width, height)
  assert.equal(outside.dx, 0)
  assert.equal(outside.dy, 0)

  const center = sampleLens(width / 2, height / 2, width, height)
  const rim = sampleLens(width - 2, height / 2, width, height)
  assert.ok(Math.abs(center.dx) < 0.08, 'center stays nearly undisplaced')
  assert.ok(rim.dx > 0.08, 'right rim bends outward')
  assert.ok(Math.abs(rim.dx) > Math.abs(center.dx) * 2)
})

test('lens scale grows from rest to press to drag', () => {
  const rest = lensScaleForSize(72, 32, 'idle')
  const press = lensScaleForSize(72, 32, 'press')
  const drag = lensScaleForSize(72, 32, 'drag')
  assert.ok(press > rest)
  assert.ok(drag > press)
})
