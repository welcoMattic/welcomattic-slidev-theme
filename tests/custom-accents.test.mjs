// Guards for https://github.com/welcoMattic/welcomattic-slidev-theme/issues/3
// (custom accents via themeConfig): `themeConfig.accents` entries must become
// --a-<name> / --a-<name>-rgb :root vars so <Card accent="brand-blue"> resolves
// with no per-deck CSS, and the wiring must stay in place.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { hexToRgb, isValidAccentName, buildAccentVars, buildAccentCss } from '../utils/accents.ts'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

test('hexToRgb converts #rrggbb and #rgb to "r,g,b"', () => {
  assert.equal(hexToRgb('#235ba8'), '35,91,168')
  assert.equal(hexToRgb('#f7941d'), '247,148,29')
  assert.equal(hexToRgb('#ffffff'), '255,255,255')
  assert.equal(hexToRgb('#FFF'), '255,255,255')
  assert.equal(hexToRgb('#abc'), '170,187,204')
})

test('hexToRgb rejects non-hex colors', () => {
  for (const bad of ['235ba8', '#12345', 'red', '#gggggg', '']) {
    assert.throws(() => hexToRgb(bad), /Invalid hex color/)
  }
})

test('accent names must be valid CSS identifier parts', () => {
  assert.ok(isValidAccentName('brand-blue'))
  assert.ok(isValidAccentName('brandBlue_2'))
  assert.ok(!isValidAccentName('9lives'))
  assert.ok(!isValidAccentName('has space'))
  assert.ok(!isValidAccentName(''))
})

test('buildAccentVars emits --a-<name> and --a-<name>-rgb for each entry', () => {
  const vars = buildAccentVars({ 'brand-blue': '#235ba8', 'brand-orange': '#F7941D' })
  assert.deepEqual(vars, {
    '--a-brand-blue': '#235ba8',
    '--a-brand-blue-rgb': '35,91,168',
    '--a-brand-orange': '#f7941d',
    '--a-brand-orange-rgb': '247,148,29',
  })
})

test('buildAccentVars skips invalid entries instead of breaking the deck', () => {
  const vars = buildAccentVars({ good: '#123456', 'bad-color': 'blue', '9bad': '#123456' })
  assert.deepEqual(vars, { '--a-good': '#123456', '--a-good-rgb': '18,52,86' })
})

test('buildAccentCss serializes a :root rule and stays empty without accents', () => {
  assert.equal(buildAccentCss({ 'brand-blue': '#235ba8' }), ':root{--a-brand-blue:#235ba8;--a-brand-blue-rgb:35,91,168;}')
  assert.equal(buildAccentCss({}), '')
  assert.equal(buildAccentCss(undefined), '')
})

test('Card resolves string accents through var(--a-<accent>)', () => {
  const card = readFileSync(join(root, 'components', 'Card.vue'), 'utf8')
  assert.match(card, /var\(--a-\$\{props\.accent\}\)/, 'Card must expose --a-<accent>')
  assert.match(card, /var\(--a-\$\{props\.accent\}-rgb\)/, 'Card must expose --a-<accent>-rgb')
  assert.match(card, /accent\?:\s*number \| string/, 'accent prop must accept names, not only indexes')
})

test('global-bottom injects the accent :root rule from themeConfig.accents', () => {
  const gb = readFileSync(join(root, 'global-bottom.vue'), 'utf8')
  assert.match(gb, /buildAccentCss\(\$slidev\.themeConfigs\?\.accents/, 'must read themeConfig.accents')
  assert.match(gb, /data-welcomattic-accents/, 'must inject a single identifiable <style> in <head>')
})
