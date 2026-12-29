import sax, { type QualifiedTag } from 'sax'

/**
 * SVG-г зөвшөөрсөн жагсаалтаар (allowlist) дахин бүтээнэ.
 *
 * Эх файлыг «засаж» биш, задлаад зөвхөн аюулгүй элемент, атрибутыг шинээр бичдэг тул
 * script, style, foreignObject, event handler (on*), гадны холбоос, javascript:/data: URL
 * гаралтад ороход боломжгүй. Payload өөрөө ч SVG-г шалгадаг; энэ нь хоёр дахь давхарга.
 */

export const SVG_MAX_BYTES = 1024 * 1024
const MAX_DEPTH = 64
const MAX_ELEMENTS = 20_000
const SVG_NS = 'http://www.w3.org/2000/svg'
const XLINK_NS = 'http://www.w3.org/1999/xlink'

const ALLOWED_ELEMENTS = new Set(
  [
    'svg',
    'g',
    'defs',
    'symbol',
    'use',
    'path',
    'rect',
    'circle',
    'ellipse',
    'line',
    'polyline',
    'polygon',
    'text',
    'tspan',
    'title',
    'desc',
    'linearGradient',
    'radialGradient',
    'stop',
    'clipPath',
    'mask',
    'pattern',
    'marker',
    'filter',
    'feGaussianBlur',
    'feOffset',
    'feBlend',
    'feColorMatrix',
    'feFlood',
    'feComposite',
    'feMerge',
    'feMergeNode',
    'feDropShadow',
  ].map((n) => n.toLowerCase()),
)

/** Текст агуулж болох элементүүд. */
const TEXT_ELEMENTS = new Set(['text', 'tspan', 'title', 'desc'])

/** Зөвхөн `#id` гэсэн дотоод холбоос авч болох элементүүд. */
const HREF_ELEMENTS = new Set(['use', 'lineargradient', 'radialgradient', 'pattern'])

const ALLOWED_ATTRIBUTES = new Set(
  [
    'id',
    'class',
    'role',
    'aria-label',
    'aria-hidden',
    'focusable',
    'version',
    'viewBox',
    'preserveAspectRatio',
    'width',
    'height',
    'x',
    'y',
    'x1',
    'y1',
    'x2',
    'y2',
    'cx',
    'cy',
    'r',
    'rx',
    'ry',
    'fx',
    'fy',
    'dx',
    'dy',
    'd',
    'points',
    'transform',
    'pathLength',
    'fill',
    'fill-opacity',
    'fill-rule',
    'stroke',
    'stroke-width',
    'stroke-linecap',
    'stroke-linejoin',
    'stroke-miterlimit',
    'stroke-dasharray',
    'stroke-dashoffset',
    'stroke-opacity',
    'opacity',
    'color',
    'display',
    'visibility',
    'clip-path',
    'clip-rule',
    'mask',
    'filter',
    'marker-start',
    'marker-mid',
    'marker-end',
    'vector-effect',
    'shape-rendering',
    'paint-order',
    'font-family',
    'font-size',
    'font-weight',
    'font-style',
    'text-anchor',
    'dominant-baseline',
    'letter-spacing',
    'offset',
    'stop-color',
    'stop-opacity',
    'gradientUnits',
    'gradientTransform',
    'spreadMethod',
    'patternUnits',
    'patternContentUnits',
    'patternTransform',
    'clipPathUnits',
    'maskUnits',
    'maskContentUnits',
    'markerWidth',
    'markerHeight',
    'markerUnits',
    'refX',
    'refY',
    'orient',
    'stdDeviation',
    'in',
    'in2',
    'result',
    'mode',
    'type',
    'values',
    'operator',
    'k1',
    'k2',
    'k3',
    'k4',
    'flood-color',
    'flood-opacity',
  ].map((n) => n.toLowerCase()),
)

/** Анхны том жижиг үсгийг сэргээх (SVG атрибут, элемент case-sensitive). */
const CANONICAL = new Map<string, string>()
for (const n of [
  'viewBox',
  'preserveAspectRatio',
  'pathLength',
  'gradientUnits',
  'gradientTransform',
  'spreadMethod',
  'patternUnits',
  'patternContentUnits',
  'patternTransform',
  'clipPathUnits',
  'maskUnits',
  'maskContentUnits',
  'markerWidth',
  'markerHeight',
  'markerUnits',
  'refX',
  'refY',
  'stdDeviation',
  'linearGradient',
  'radialGradient',
  'clipPath',
  'feGaussianBlur',
  'feOffset',
  'feBlend',
  'feColorMatrix',
  'feFlood',
  'feComposite',
  'feMerge',
  'feMergeNode',
  'feDropShadow',
])
  CANONICAL.set(n.toLowerCase(), n)

const canonical = (name: string) => CANONICAL.get(name.toLowerCase()) ?? name

const LOCAL_REF = /^#[A-Za-z_][\w.-]{0,127}$/
const URL_FN = /url\s*\(/i
const LOCAL_URL_FN = /^url\(\s*['"]?#[A-Za-z_][\w.-]{0,127}['"]?\s*\)$/

/** Хяналтын тэмдэгт, зай хассаны дараа аюултай схем байгаа эсэх. */
function hasDangerousScheme(value: string): boolean {
  let compact = ''
  for (const ch of value) {
    const code = ch.codePointAt(0) ?? 0
    if (code > 0x20 && code !== 0x7f) compact += ch
  }
  compact = compact.toLowerCase()
  return (
    compact.includes('javascript:') ||
    compact.includes('vbscript:') ||
    compact.includes('data:') ||
    compact.includes('expression(') ||
    compact.includes('&#') ||
    compact.includes('\\')
  )
}

function safeAttribute(element: string, name: string, value: string): string | null {
  if (value.length > 100_000) return null
  if (hasDangerousScheme(value)) return null
  if (name === 'href') {
    return HREF_ELEMENTS.has(element) && LOCAL_REF.test(value.trim()) ? value.trim() : null
  }
  if (!ALLOWED_ATTRIBUTES.has(name)) return null
  if (URL_FN.test(value)) return LOCAL_URL_FN.test(value.trim()) ? value.trim() : null
  return value
}

const escapeText = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const escapeAttr = (s: string) => escapeText(s).replace(/"/g, '&quot;')

export class SvgSanitizeError extends Error {}

type Frame = { name: string; keep: boolean }

/**
 * Аюулгүй SVG буцаана. SVG биш, DOCTYPE/ENTITY-тэй, хэт том эсвэл гүн бол алдаа шиднэ.
 */
export function sanitizeSvg(input: Buffer | string): string {
  const raw = typeof input === 'string' ? Buffer.from(input, 'utf8') : input
  if (raw.length > SVG_MAX_BYTES) throw new SvgSanitizeError('SVG 1 MB-аас том байна.')
  let text = raw.toString('utf8')
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1)

  const decl = /^\s*<\?xml[^>]*encoding\s*=\s*["']([^"']+)["']/i.exec(text)
  if (decl && !/^utf-?8$/i.test(decl[1])) {
    throw new SvgSanitizeError('SVG-ийг UTF-8 кодчилолтой хадгална.')
  }
  // DTD, entity нь XXE ба «billion laughs» халдлагын гарц.
  if (/<!DOCTYPE|<!ENTITY/i.test(text)) {
    throw new SvgSanitizeError('DOCTYPE эсвэл ENTITY-тэй SVG хүлээж авахгүй.')
  }

  const parser = sax.parser(true, { xmlns: true, strictEntities: true, position: false })
  const out: string[] = []
  const stack: Frame[] = []
  let dropDepth = 0
  let elements = 0
  let sawRoot = false
  let error: Error | null = null

  parser.onerror = (e: Error) => {
    error = new SvgSanitizeError(`SVG-ийн бүтэц буруу: ${e.message.split('\n')[0]}`)
    throw error
  }

  parser.onopentag = (node: QualifiedTag) => {
    elements += 1
    if (elements > MAX_ELEMENTS) throw new SvgSanitizeError('SVG хэт олон элементтэй.')
    if (stack.length >= MAX_DEPTH) throw new SvgSanitizeError('SVG хэт гүн давхаргатай.')

    const local = node.local.toLowerCase()
    if (!sawRoot) {
      sawRoot = true
      if (local !== 'svg' || node.uri !== SVG_NS) {
        throw new SvgSanitizeError('Файлын үндэс <svg xmlns="http://www.w3.org/2000/svg"> биш.')
      }
    }

    const parentDropped = dropDepth > 0
    const keep = !parentDropped && node.uri === SVG_NS && ALLOWED_ELEMENTS.has(local)
    stack.push({ name: local, keep })
    if (!keep) {
      dropDepth += 1
      return
    }

    const attrs: string[] = []
    if (local === 'svg' && stack.length === 1) attrs.push(`xmlns="${SVG_NS}"`)
    for (const attr of Object.values(node.attributes)) {
      const { local: aLocal, uri, prefix, value } = attr
      // xmlns:* зарлалыг дахин бичихгүй (зөвхөн SVG namespace хэрэглэнэ).
      if (prefix === 'xmlns' || attr.name === 'xmlns') continue
      let name: string
      if (uri === XLINK_NS && aLocal === 'href') name = 'href'
      else if (uri === '' || uri === undefined) name = aLocal.toLowerCase()
      else continue // өөр namespace-ийн атрибут (xml:, inkscape:, sodipodi: г.м.)
      if (name.startsWith('on')) continue
      const safe = safeAttribute(local, name, value)
      if (safe === null) continue
      attrs.push(`${canonical(name)}="${escapeAttr(safe)}"`)
    }
    out.push(`<${canonical(local)}${attrs.length ? ' ' + attrs.join(' ') : ''}>`)
  }

  parser.onclosetag = () => {
    const frame = stack.pop()
    if (!frame) return
    if (!frame.keep) {
      dropDepth -= 1
      return
    }
    out.push(`</${canonical(frame.name)}>`)
  }

  const onText = (t: string) => {
    const top = stack.at(-1)
    if (!top || !top.keep || dropDepth > 0) return
    if (TEXT_ELEMENTS.has(top.name)) out.push(escapeText(t))
  }
  parser.ontext = onText
  parser.oncdata = onText
  // Тайлбар, processing instruction, DOCTYPE — бүгд хаягдана.

  try {
    parser.write(text).close()
  } catch (e) {
    if (e instanceof SvgSanitizeError) throw e
    throw error ?? new SvgSanitizeError('SVG-ийг уншиж чадсангүй.')
  }
  if (!sawRoot) throw new SvgSanitizeError('SVG элемент олдсонгүй.')

  return out.join('')
}
