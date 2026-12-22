/**
 * Custom accents declared in the deck headmatter:
 *
 * ```yaml
 * themeConfig:
 *   accents:
 *     brand-blue: "#235ba8"
 *     brand-orange: "#f7941d"
 * ```
 *
 * Each entry becomes two :root CSS variables, `--a-<name>` and
 * `--a-<name>-rgb`, which is exactly what <Card accent="<name>"> resolves
 * (var(--a-<name>) / var(--a-<name>-rgb)). No per-deck CSS needed.
 */

const HEX_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/
// CSS custom property name: --a-<name>, <name> must be a valid identifier part.
const NAME_RE = /^[a-zA-Z_][\w-]*$/

export function isValidAccentName(name: string): boolean {
  return NAME_RE.test(name)
}

/** '#235ba8' -> '35,91,168' (also accepts the shorthand '#abc'). */
export function hexToRgb(hex: string): string {
  if (!HEX_RE.test(hex))
    throw new Error(`Invalid hex color "${hex}" (expected #rgb or #rrggbb)`)
  let h = hex.slice(1)
  if (h.length === 3)
    h = h.split('').map((c) => c + c).join('')
  const n = parseInt(h, 16)
  return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`
}

/**
 * Build the CSS variable map for a `themeConfig.accents` record.
 * Invalid names are rejected; invalid colors are skipped with a warning so a
 * typo never breaks the whole deck render.
 */
export function buildAccentVars(accents: Record<string, string>): Record<string, string> {
  const vars: Record<string, string> = {}
  for (const [name, color] of Object.entries(accents ?? {})) {
    if (!isValidAccentName(name)) {
      console.warn(`[welcomattic] themeConfig.accents: ignoring invalid name "${name}"`)
      continue
    }
    if (typeof color !== 'string' || !HEX_RE.test(color)) {
      console.warn(`[welcomattic] themeConfig.accents: ignoring "${name}" (not a #hex color: ${String(color)})`)
      continue
    }
    vars[`--a-${name}`] = color.toLowerCase()
    vars[`--a-${name}-rgb`] = hexToRgb(color)
  }
  return vars
}

/** Serialize the accent vars as a :root rule, '' when there is nothing to inject. */
export function buildAccentCss(accents: Record<string, string>): string {
  const vars = buildAccentVars(accents)
  const entries = Object.entries(vars)
  if (!entries.length)
    return ''
  const body = entries.map(([k, v]) => `${k}:${v};`).join('')
  return `:root{${body}}`
}
