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

/* ------------------------------------------------------------------ */
/* Minimal CSS parser: flattens nesting, expands comma selectors.      */
/* ------------------------------------------------------------------ */

function stripComments(source) {
  return source.replace(/\/\*[\s\S]*?\*\//g, '')
}

function combineSelectors(parents, child) {
  const children = child.split(',').map((s) => s.trim()).filter(Boolean)
  if (!parents.length) return children
  const out = []
  for (const parent of parents) {
    for (const c of children) {
      out.push(c.includes('&') ? c.replace(/&/g, parent) : `${parent} ${c}`)
    }
  }
  return out
}

function parseRules(source) {
  const rules = []
  let order = 0

  function parseBlock(text, parents) {
    let i = 0
    while (i < text.length) {
      // read prelude until '{' (nested rule) or ';' (declaration)
      let start = i
      let depth = 0
      while (i < text.length) {
        const ch = text[i]
        if (ch === '(') depth++
        else if (ch === ')') depth--
        else if (depth === 0 && ch === '{') break
        else if (depth === 0 && ch === ';') break
        i++
      }
      const prelude = text.slice(start, i).trim()
      if (i >= text.length) {
        if (prelude) addDeclaration(parents, prelude, rules, order++)
        return
      }
      if (text[i] === ';') {
        if (prelude) addDeclaration(parents, prelude, rules, order++)
        i++
        continue
      }
      // text[i] === '{': find matching close brace
      const bodyStart = i + 1
      let j = bodyStart
      let braceDepth = 1
      while (j < text.length && braceDepth > 0) {
        if (text[j] === '{') braceDepth++
        else if (text[j] === '}') braceDepth--
        j++
      }
      const body = text.slice(bodyStart, j - 1)
      const selectors = combineSelectors(parents, prelude)
      rules.push({ selectors, body, order: order++ })
      parseBlock(body, selectors)
      i = j
    }
  }

  parseBlock(source, [])
  return rules
}

function addDeclaration(parents, prelude, rules, order) {
  if (!parents.length) return
  const idx = prelude.indexOf(':')
  if (idx === -1) return
  const prop = prelude.slice(0, idx).trim().toLowerCase()
  const value = prelude.slice(idx + 1).trim()
  rules.push({ selectors: parents, declaration: { prop, value }, order })
}

function specificity(selector) {
  let a = 0, b = 0, c = 0
  const tokens = selector.match(/#[\w-]+|\.[\w-]+|\[[^\]]*\]|::?[\w-]+|[a-zA-Z][\w-]*|\*/g) || []
  for (const t of tokens) {
    if (t.startsWith('#')) a++
    else if (t.startsWith('.') || t.startsWith('[') || (t.startsWith(':') && !t.startsWith('::'))) b++
    else if (t.startsWith('::')) c++
    else if (t === '*') continue
    else c++
  }
  return [a, b, c]
}

function normalize(selector) {
  return selector.replace(/\s+/g, ' ').trim()
}

// Flatten the parsed rules into one entry per selector. parseRules already
// collected every declaration with its fully combined selector, so this is
// just a normalization pass.
function flatten(cssText) {
  const flat = []
  for (const rule of parseRules(stripComments(cssText))) {
    if (!rule.declaration) continue
    for (const sel of rule.selectors) {
      flat.push({ selector: normalize(sel), prop: rule.declaration.prop, value: rule.declaration.value, order: rule.order })
    }
  }
  return flat
}

function compareSpec(a, b) {
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] - b[i]
  return 0
}

// Effective value of `prop` for an exact selector, per the cascade.
function effectiveValue(flat, selector, prop) {
  const target = normalize(selector)
  const matches = flat.filter((r) => r.selector === target && r.prop === prop)
  if (!matches.length) return null
  matches.sort((x, y) => compareSpec(specificity(x.selector), specificity(y.selector)) || x.order - y.order)
  return matches[matches.length - 1].value
}

function toPx(value, basePx) {
  const m = String(value).match(/^([\d.]+)\s*(rem|em|px)$/)
  assert.ok(m, `cannot parse length "${value}"`)
  const n = parseFloat(m[1])
  if (m[2] === 'px') return n
  if (m[2] === 'rem') return n * 16
  return n * basePx
}

/* ------------------------------------------------------------------ */
/* Tests                                                               */
/* ------------------------------------------------------------------ */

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
