// Guards for https://github.com/welcoMattic/welcomattic-slidev-theme/issues/3
// (built-in `agenda` layout): the layout must exist with a configurable column
// count, lay the slide content out as a card grid with the title spanning all
// columns, and reuse the default layout's title tick + bottom safe-area.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { flatten, effectiveValue, allValues } from './helpers/css.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const css = readFileSync(join(root, 'styles', 'layout.css'), 'utf8')
const flat = flatten(css)

test('layouts/agenda.vue exists and exposes a `cols` frontmatter prop (default 3)', () => {
  const path = join(root, 'layouts', 'agenda.vue')
  assert.ok(existsSync(path), 'layouts/agenda.vue must exist')
  const src = readFileSync(path, 'utf8')
  assert.match(src, /cols\?:\s*number/, 'agenda layout must declare a cols prop')
  assert.match(src, /cols:\s*3/, 'cols must default to 3')
  assert.match(src, /agenda-grid/, 'must render the agenda-grid wrapper')
  assert.match(src, /'--agenda-cols':\s*cols/, 'must bind cols to --agenda-cols')
  assert.match(src, /slidev-layout agenda/, 'root must carry the agenda layout class')
})

test('agenda grid is a CSS grid driven by --agenda-cols with the theme gap', () => {
  const sel = '.slidev-layout.agenda .agenda-grid'
  assert.equal(effectiveValue(flat, sel, 'display'), 'grid')
  const cols = effectiveValue(flat, sel, 'grid-template-columns')
  assert.ok(cols, 'grid-template-columns must be set')
  assert.match(cols, /repeat\(var\(--agenda-cols,\s*3\)/, `unexpected grid-template-columns: ${cols}`)
  assert.equal(effectiveValue(flat, sel, 'gap'), 'var(--sp-6)')
  // Rows size to their content: cards must not be stretched into huge frames.
  assert.equal(effectiveValue(flat, sel, 'align-content'), 'start')
})

test('agenda title and intro span all grid columns, cards auto-place below', () => {
  for (const sel of ['.slidev-layout.agenda .agenda-grid > h1', '.slidev-layout.agenda .agenda-grid > p']) {
    assert.equal(effectiveValue(flat, sel, 'grid-column'), '1 / -1', `${sel} must span all columns`)
  }
})

test('agenda reuses the default layout title treatment (tick + safe area)', () => {
  // The default group selector must include the agenda class.
  const groupMembers = allValues(flat, '.slidev-layout.agenda', 'padding-bottom')
  assert.ok(groupMembers.length > 0, 'agenda must get the bottom safe-area padding from the default group')
  // Title tick: full-width underline removed, short accent tick present.
  assert.equal(effectiveValue(flat, '.slidev-layout.agenda h1', 'border-bottom'), 'none')
  assert.equal(effectiveValue(flat, '.slidev-layout.agenda h1::after', 'position'), 'absolute')
  assert.equal(effectiveValue(flat, '.slidev-layout.agenda h1::after', 'bottom'), '0')
})

test('example deck demos the agenda layout with a custom accent', () => {
  const example = readFileSync(join(root, 'example.md'), 'utf8')
  assert.match(example, /layout:\s*agenda/, 'example.md must contain an agenda slide')
  assert.match(example, /accents:/, 'example.md must demo themeConfig.accents')
  assert.match(example, /accent="[\w-]+"/, 'agenda slide must use a named custom accent on a Card')
})
