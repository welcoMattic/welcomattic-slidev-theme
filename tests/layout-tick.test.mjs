// Regression guard for https://github.com/welcoMattic/welcomattic-slidev-theme/issues/1
// and https://github.com/welcoMattic/welcomattic-slidev-theme/issues/4
//
// Every layout with an accent tick (a ::after pinned at `bottom: 0` of the
// h1) must keep enough `padding-bottom` so the tick never touches the title,
// whether it fits on one line or wraps. The gap between the last line of the
// title and the tick is `padding-bottom - tick height`.
//
// These tests parse styles/layout.css, resolve the cascade for the `h1` of
// each layout and assert the effective clearance stays above a safe floor.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { flatten, effectiveValue } from './helpers/css.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const css = readFileSync(join(root, 'styles', 'layout.css'), 'utf8')

// One entry per layout carrying a title tick.
// basePx = h1 font-size, used to resolve `em` padding values.
// centered = tick centered under the title (big hero layouts), else left-aligned.
const LAYOUTS = [
  { name: 'statement', basePx: 4.6 * 16, centered: true },
  { name: 'fact', basePx: 4.6 * 16, centered: true },
  { name: 'center', basePx: 1.1 * 16, centered: true },
  { name: 'section', basePx: 5 * 16, centered: false },
  { name: 'default', basePx: 2.25 * 16, centered: false },
  { name: 'agenda', basePx: 2.25 * 16, centered: false },
]
// Minimum gap we want between the last line box of the title and the tick.
const MIN_CLEARANCE_PX = 8
// 0.9rem at the default 16px root, the floor suggested in issue #1.
const MIN_PADDING_PX = 14.4

function toPx(value, basePx) {
  const m = String(value).match(/^([\d.]+)\s*(rem|em|px)$/)
  assert.ok(m, `cannot parse length "${value}"`)
  const n = parseFloat(m[1])
  if (m[2] === 'px') return n
  if (m[2] === 'rem') return n * 16
  return n * basePx
}

const flat = flatten(css)

for (const { name, basePx, centered } of LAYOUTS) {
  const h1 = `.slidev-layout.${name} h1`
  const tick = `${h1}::after`

  test(`${name}: h1 keeps enough padding-bottom so the tick never touches a wrapped title`, () => {
    const raw = effectiveValue(flat, h1, 'padding-bottom')
    assert.ok(raw, `${h1} must declare padding-bottom`)
    const paddingPx = toPx(raw, basePx)
    const tickRaw = effectiveValue(flat, tick, 'height')
    assert.ok(tickRaw, `${tick} must declare a height`)
    const tickPx = toPx(tickRaw, basePx)
    assert.ok(
      paddingPx >= MIN_PADDING_PX,
      `${h1} padding-bottom is ${raw} (${paddingPx}px); need >= ${MIN_PADDING_PX}px`,
    )
    assert.ok(
      paddingPx - tickPx >= MIN_CLEARANCE_PX,
      `${name}: clearance between last title line and ${tickPx}px tick is ${paddingPx - tickPx}px (< ${MIN_CLEARANCE_PX}px)`,
    )
  })

  test(`${name}: accent tick ::after is present, pinned to the h1 bottom and aligned per layout`, () => {
    assert.equal(effectiveValue(flat, tick, 'content'), '""', `${tick} must render the tick`)
    assert.equal(effectiveValue(flat, tick, 'position'), 'absolute')
    assert.equal(effectiveValue(flat, tick, 'bottom'), '0')
    assert.ok(effectiveValue(flat, tick, 'height'), 'tick must have a height')
    assert.ok(effectiveValue(flat, tick, 'background'), 'tick must keep its accent background')
    if (centered) {
      assert.equal(effectiveValue(flat, tick, 'left'), '50%')
      assert.equal(effectiveValue(flat, tick, 'transform'), 'translateX(-50%)')
    } else {
      assert.equal(effectiveValue(flat, tick, 'left'), '0')
    }
  })

  test(`${name}: full-width underline stays removed where the tick replaces it`, () => {
    // cover/about-me keep a real border-bottom by design; the tick layouts don't.
    assert.equal(effectiveValue(flat, h1, 'border-bottom'), 'none')
  })
}
