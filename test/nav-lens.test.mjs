import assert from 'node:assert/strict'
import test from 'node:test'
import { lensMagnification, lensScaleForSize, sampleLens } from '../src/nav-lens.js'

test('lens map is neutral outside the pill and magnifies the interior', () => {
  const width = 72
  const height = 32
  const outside = sampleLens(-4, 16, width, height, 'drag')
  assert.equal(outside.dx, 0)
  assert.equal(outside.dy, 0)

  const center = sampleLens(width / 2, height / 2, width, height, 'drag')
  const interior = sampleLens(width * 0.72, height / 2, width, height, 'drag')
  const rim = sampleLens(width - 1.2, height / 2, width, height, 'drag')
  assert.ok(Math.abs(center.dx) < 0.4, 'center stays nearly undisplaced')
  assert.ok(interior.dx < -1, 'right interior samples inward so the label magnifies')
  assert.ok(Math.abs(rim.dx) < Math.abs(interior.dx), 'rim eases back so a partial label stays intact')

  const focusX = width * 0.28
  const beside = sampleLens(focusX + 10, height / 2, width, height, 'drag', focusX, height / 2)
  assert.ok(beside.dx < -1, 'an off-center label still magnifies around the word')
})

test('lens scale grows from rest to press to drag', () => {
  assert.equal(lensMagnification('idle'), 1)
  assert.ok(lensMagnification('press') > lensMagnification('idle'))
  assert.ok(lensMagnification('drag') > lensMagnification('press'))

  const rest = lensScaleForSize(72, 32, 'idle')
  const press = lensScaleForSize(72, 32, 'press')
  const drag = lensScaleForSize(72, 32, 'drag')
  assert.ok(press > rest)
  assert.ok(drag > press)
})
