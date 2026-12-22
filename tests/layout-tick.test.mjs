// Regression guard for https://github.com/welcoMattic/welcomattic-slidev-theme/issues/1
// On the `statement`, `fact` and `center` layouts the accent tick is a
// `::after` pinned at `bottom: 0` of the `h1`. The gap between the last line
// of the title and the tick is `padding-bottom - tick height`, so a small
// `padding-bottom` glues the tick to the text as soon as the `h1` wraps.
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

const LAYOUTS = ['statement', 'fact', 'center']
// Tick geometry from the harmonized ::after rule (height 6px at bottom: 0).
const TICK_HEIGHT_PX = 6
// Minimum gap we want between the last line box of the title and the tick.
const MIN_CLEARANCE_PX = 8
// 0.9rem at the default 16px root, the floor suggested in the issue.
const MIN_PADDING_PX = 14.4
// h1 font-size used to resolve `em` padding values per layout.
const H1_BASE_PX = { statement: 4.6 * 16, fact: 4.6 * 16, center: 1.1 * 16 }

function toPx(value, basePx) {
  const m = String(value).match(/^([\d.]+)\s*(rem|em|px)$/)
  assert.ok(m, `cannot parse length "${value}"`)
  const n = parseFloat(m[1])
  if (m[2] === 'px') return n
  if (m[2] === 'rem') return n * 16
  return n * basePx
}

const flat = flatten(css)

for (const layout of LAYOUTS) {
  test(`${layout}: h1 keeps enough padding-bottom so the tick never touches a wrapped title`, () => {
    const raw = effectiveValue(flat, `.slidev-layout.${layout} h1`, 'padding-bottom')
    assert.ok(raw, `.slidev-layout.${layout} h1 must declare padding-bottom`)
    const px = toPx(raw, H1_BASE_PX[layout])
    assert.ok(
      px >= MIN_PADDING_PX,
      `.slidev-layout.${layout} h1 padding-bottom is ${raw} (${px}px); ` +
        `need >= ${MIN_PADDING_PX}px so the ${TICK_HEIGHT_PX}px tick at bottom:0 ` +
        `keeps >= ${MIN_CLEARANCE_PX}px clearance below the last text line`,
    )
    assert.ok(
      px - TICK_HEIGHT_PX >= MIN_CLEARANCE_PX,
      `clearance between last title line and tick is ${px - TICK_HEIGHT_PX}px (< ${MIN_CLEARANCE_PX}px)`,
    )
  })

  test(`${layout}: accent tick ::after is present, centered and pinned to the h1 bottom`, () => {
    const sel = `.slidev-layout.${layout} h1::after`
    assert.equal(effectiveValue(flat, sel, 'content'), '""', `${sel} must render the tick`)
    assert.equal(effectiveValue(flat, sel, 'position'), 'absolute')
    assert.equal(effectiveValue(flat, sel, 'bottom'), '0')
    assert.equal(effectiveValue(flat, sel, 'height'), `${TICK_HEIGHT_PX}px`)
    assert.equal(effectiveValue(flat, sel, 'left'), '50%')
    assert.equal(effectiveValue(flat, sel, 'transform'), 'translateX(-50%)')
    assert.ok(effectiveValue(flat, sel, 'background'), 'tick must keep its accent background')
  })

  test(`${layout}: full-width underline stays removed on the harmonized h1`, () => {
    assert.equal(effectiveValue(flat, `.slidev-layout.${layout} h1`, 'border-bottom'), 'none')
  })
}
