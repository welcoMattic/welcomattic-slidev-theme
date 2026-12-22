// Minimal CSS parser shared by the test suites: strips comments, flattens
// nesting, expands comma selectors, and resolves the cascade per property.

export function stripComments(source) {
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

  function addDeclaration(parents, prelude) {
    if (!parents.length) return
    const idx = prelude.indexOf(':')
    if (idx === -1) return
    const prop = prelude.slice(0, idx).trim().toLowerCase()
    const value = prelude.slice(idx + 1).trim()
    rules.push({ selectors: parents, declaration: { prop, value }, order: order++ })
  }

  function parseBlock(text, parents) {
    let i = 0
    while (i < text.length) {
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
        if (prelude) addDeclaration(parents, prelude)
        return
      }
      if (text[i] === ';') {
        if (prelude) addDeclaration(parents, prelude)
        i++
        continue
      }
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

export function specificity(selector) {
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

export function normalize(selector) {
  return selector.replace(/\s+/g, ' ').trim()
}

// One entry per (selector, declaration); parseRules already combined selectors.
export function flatten(cssText) {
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
export function effectiveValue(flat, selector, prop) {
  const target = normalize(selector)
  const matches = flat.filter((r) => r.selector === target && r.prop === prop)
  if (!matches.length) return null
  matches.sort((x, y) => compareSpec(specificity(x.selector), specificity(y.selector)) || x.order - y.order)
  return matches[matches.length - 1].value
}

// All declarations of `prop` for an exact selector (cascade-ordered).
export function allValues(flat, selector, prop) {
  const target = normalize(selector)
  return flat
    .filter((r) => r.selector === target && r.prop === prop)
    .sort((x, y) => compareSpec(specificity(x.selector), specificity(y.selector)) || x.order - y.order)
    .map((r) => r.value)
}
