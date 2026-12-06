import { DesignData, LogoShape, LogoSpec, LogoStyle, LogoSymbol } from '../types/project'

export const LOGO_STYLES: { id: LogoStyle; label: string; desc: string }[] = [
  { id: 'gradient_badge', label: 'Gradiente Moderno', desc: 'Fundo em degradê vibrante com ícone limpo em destaque.' },
  { id: 'minimal_geo', label: 'Geométrico Minimal', desc: 'Traços puros sobre superfície sólida com borda sutil.' },
  { id: 'monogram', label: 'Monograma', desc: 'Iniciais da marca estilizadas com moldura marcante.' },
  { id: 'tech_grid', label: 'Grade Tech', desc: 'Estética técnica com malha sutil e acento luminoso.' },
  { id: 'organic_emblem', label: 'Emblema Suave', desc: 'Brilho radial suave com anel interno refinado.' },
]

export const LOGO_SHAPES: { id: LogoShape; label: string }[] = [
  { id: 'rounded_square', label: 'Quadrado suave' },
  { id: 'squircle', label: 'Squircle' },
  { id: 'circle', label: 'Círculo' },
  { id: 'hexagon', label: 'Hexágono' },
  { id: 'shield', label: 'Escudo' },
]

export const LOGO_SYMBOLS: { id: LogoSymbol; label: string }[] = [
  { id: 'layers', label: 'Camadas' },
  { id: 'spark', label: 'Faísca IA' },
  { id: 'rocket', label: 'Foguete' },
  { id: 'bolt', label: 'Raio' },
  { id: 'cube', label: 'Cubo 3D' },
  { id: 'hexagon', label: 'Hexágono' },
  { id: 'code', label: 'Código' },
  { id: 'compass', label: 'Bússola' },
  { id: 'shield', label: 'Escudo' },
  { id: 'pulse', label: 'Pulso' },
  { id: 'flame', label: 'Chama' },
  { id: 'monogram', label: 'Iniciais' },
]

export function getSafeLogo(design: DesignData, projectName = 'SkaFold'): LogoSpec {
  const primary = /^#[0-9a-fA-F]{6}$/.test(design.tokens.primaryColor) ? design.tokens.primaryColor : '#8b5cf6'
  const accent = /^#[0-9a-fA-F]{6}$/.test(design.tokens.accentColor) ? design.tokens.accentColor : '#f97316'
  const raw = design.logo

  return {
    brandName: raw?.brandName ?? formatBrandName(projectName),
    tagline: raw?.tagline ?? '',
    concept: raw?.concept ?? '',
    style: raw?.style ?? 'gradient_badge',
    shape: raw?.shape ?? 'rounded_square',
    symbol: raw?.symbol ?? 'layers',
    backgroundColor: raw?.backgroundColor || primary,
    accentColor: raw?.accentColor || accent,
    includeWordmark: raw?.includeWordmark ?? true,
    usageNotes:
      raw?.usageNotes ??
      'Aplicar em public/logo.svg (header/sidebar) e public/favicon.svg (aba do navegador), preservando contraste em tema claro e escuro.',
  }
}

export function formatBrandName(slugOrName: string): string {
  const cleaned = slugOrName.trim()
  if (!cleaned) return 'Meu Projeto'
  if (/[A-Z]/.test(cleaned) || cleaned.includes(' ')) return cleaned
  return cleaned
    .split(/[-_]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

export function getMonogramInitials(name: string): string {
  const words = name
    .replace(/[^a-zA-ZÀ-ÿ0-9\s-]/g, ' ')
    .split(/[\s-]+/)
    .filter(Boolean)
  if (words.length === 0) return 'SK'
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return (words[0][0] + words[1][0]).toUpperCase()
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function sanitizeHex(hex: string, fallback: string): string {
  return /^#[0-9a-fA-F]{6}$/.test(hex.trim()) ? hex.trim() : fallback
}

function renderShapeClipPath(shape: LogoShape): string {
  switch (shape) {
    case 'circle':
      return '<circle cx="32" cy="32" r="29" />'
    case 'squircle':
      return '<path d="M32 3C52 3 61 12 61 32C61 52 52 61 32 61C12 61 3 52 3 32C3 12 12 3 32 3Z" />'
    case 'hexagon':
      return '<polygon points="32,3 57,17.5 57,46.5 32,61 7,46.5 7,17.5" />'
    case 'shield':
      return '<path d="M32 4L56 13V31C56 46 45.5 55.5 32 61C18.5 55.5 8 46 8 31V13L32 4Z" />'
    case 'rounded_square':
    default:
      return '<rect x="3" y="3" width="58" height="58" rx="15" />'
  }
}

function renderSymbolPaths(symbol: LogoSymbol, initials: string): string {
  switch (symbol) {
    case 'spark':
      return `<path d="M32 14L36.5 27.5L50 32L36.5 36.5L32 50L27.5 36.5L14 32L27.5 27.5L32 14Z" fill="#ffffff" />
  <circle cx="46" cy="18" r="2.6" fill="#ffffff" opacity="0.85" />`
    case 'rocket':
      return `<path d="M44 20C36 20 28 24 23 31L18 32L22 37L27 41L28 46C35 41 44 33 44 20Z" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
  <circle cx="35.5" cy="28.5" r="2.5" fill="#ffffff" />
  <path d="M21 43L16 48" stroke="#ffffff" stroke-width="3" stroke-linecap="round" />`
    case 'bolt':
      return `<path d="M35 14L19 34H31L29 50L45 30H33L35 14Z" fill="#ffffff" stroke="#ffffff" stroke-width="1.5" stroke-linejoin="round" />`
    case 'cube':
      return `<path d="M32 15L47 23.5V40.5L32 49L17 40.5V23.5L32 15Z" fill="none" stroke="#ffffff" stroke-width="3" stroke-linejoin="round" />
  <path d="M17 23.5L32 32L47 23.5M32 32V49" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />`
    case 'hexagon':
      return `<polygon points="32,15 47,23.5 47,40.5 32,49 17,40.5 17,23.5" fill="none" stroke="#ffffff" stroke-width="3" stroke-linejoin="round" />
  <polygon points="32,23 40,27.5 40,36.5 32,41 24,36.5 24,27.5" fill="#ffffff" opacity="0.9" />`
    case 'code':
      return `<path d="M24 23L15 32L24 41M40 23L49 32L40 41M35 19L29 45" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" />`
    case 'compass':
      return `<circle cx="32" cy="32" r="15" fill="none" stroke="#ffffff" stroke-width="2.8" />
  <polygon points="39,25 34.5,34.5 25,39 29.5,29.5" fill="#ffffff" />`
    case 'shield':
      return `<path d="M32 16L45 21V31.5C45 39.5 39.5 45.5 32 48.5C24.5 45.5 19 39.5 19 31.5V21L32 16Z" fill="none" stroke="#ffffff" stroke-width="3" stroke-linejoin="round" />
  <path d="M26.5 32.5L30.2 36.2L38 28.2" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />`
    case 'pulse':
      return `<path d="M14 33H22L26 20L33 44L38 28L42 33H50" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" />`
    case 'flame':
      return `<path d="M33 15C38 22 44 26.5 44 34.5C44 41.5 38.6 47 32 47C25.4 47 20 41.5 20 34.5C20 29 23.5 24.5 27.5 21.5C27.2 25.5 29.2 28 31.5 28.5C30 23.5 31 19 33 15Z" fill="#ffffff" />`
    case 'monogram':
      return `<text x="32" y="39" text-anchor="middle" fill="#ffffff" font-family="Plus Jakarta Sans, Inter, system-ui, sans-serif" font-size="22" font-weight="800" letter-spacing="-0.04em">${escapeXml(initials)}</text>`
    case 'layers':
    default:
      return `<path d="M32 17L48 25L32 33L16 25L32 17Z" fill="#ffffff" />
  <path d="M16 33L32 41L48 33" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity="0.88" />
  <path d="M16 40.5L32 48.5L48 40.5" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity="0.65" />`
  }
}

export function generateLogoIconSvg(logo: LogoSpec, projectName = 'SkaFold', uid = 'sk'): string {
  const bg = sanitizeHex(logo.backgroundColor, '#8b5cf6')
  const accent = sanitizeHex(logo.accentColor, '#f97316')
  const shapeEl = renderShapeClipPath(logo.shape)
  const initials = getMonogramInitials(logo.brandName || projectName)
  const effectiveSymbol: LogoSymbol = logo.style === 'monogram' ? 'monogram' : logo.symbol

  const gradId = `g-${uid}`
  const radId = `r-${uid}`
  const clipId = `c-${uid}`

  let fillLayer = `<g clip-path="url(#${clipId})">`
  if (logo.style === 'minimal_geo') {
    fillLayer += `<rect width="64" height="64" fill="${bg}" />
    <rect x="6" y="6" width="52" height="52" rx="12" fill="none" stroke="${accent}" stroke-opacity="0.45" stroke-width="1.5" />`
  } else if (logo.style === 'tech_grid') {
    fillLayer += `<rect width="64" height="64" fill="#100d1d" />
    <rect width="64" height="64" fill="url(#${radId})" opacity="0.7" />
    <path d="M16 0V64M32 0V64M48 0V64M0 16H64M0 32H64M0 48H64" stroke="#ffffff" stroke-opacity="0.09" stroke-width="1" />`
  } else if (logo.style === 'organic_emblem') {
    fillLayer += `<rect width="64" height="64" fill="${bg}" />
    <circle cx="48" cy="14" r="26" fill="${accent}" opacity="0.55" />
    <circle cx="14" cy="54" r="20" fill="#ffffff" opacity="0.14" />`
  } else {
    // gradient_badge & monogram
    fillLayer += `<rect width="64" height="64" fill="url(#${gradId})" />
    <circle cx="52" cy="12" r="18" fill="#ffffff" opacity="0.12" />`
  }
  fillLayer += `</g>`

  const borderOverlay = shapeEl.replace('/>', ' fill="none" stroke="#ffffff" stroke-opacity="0.22" stroke-width="1.5" />')

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" role="img" aria-label="${escapeXml(logo.brandName || projectName)}">
  <defs>
    <linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${bg}" />
      <stop offset="100%" stop-color="${accent}" />
    </linearGradient>
    <radialGradient id="${radId}" cx="20%" cy="15%" r="85%">
      <stop offset="0%" stop-color="${bg}" />
      <stop offset="100%" stop-color="${accent}" />
    </radialGradient>
    <clipPath id="${clipId}">
      ${shapeEl}
    </clipPath>
  </defs>
  ${fillLayer}
  ${borderOverlay}
  ${renderSymbolPaths(effectiveSymbol, initials)}
</svg>`
}

export function generateLogoLockupSvg(
  logo: LogoSpec,
  projectName = 'SkaFold',
  mode: 'dark' | 'light' = 'dark',
  uid = 'skl'
): string {
  const brand = (logo.brandName || formatBrandName(projectName)).trim()
  const tagline = logo.tagline.trim()
  const iconSvg = generateLogoIconSvg(logo, projectName, uid)
  if (!logo.includeWordmark) {
    return iconSvg
  }

  const innerIcon = iconSvg
    .replace(/^<svg[^>]*>/, '')
    .replace(/<\/svg>\s*$/, '')

  const textColor = mode === 'dark' ? '#f6f4fb' : '#181326'
  const subColor = mode === 'dark' ? '#a79fc0' : '#5e5578'
  const width = Math.max(230, Math.min(440, 88 + Math.max(brand.length * 14, tagline.length * 7.2)))

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${Math.round(width)} 64" width="${Math.round(width)}" height="64" role="img" aria-label="${escapeXml(brand)}">
  <g>${innerIcon}</g>
  <text x="78" y="${tagline ? '31' : '40'}" fill="${textColor}" font-family="Plus Jakarta Sans, Inter, system-ui, sans-serif" font-size="22" font-weight="800" letter-spacing="-0.03em">${escapeXml(brand)}</text>
  ${
    tagline
      ? `<text x="78" y="49" fill="${subColor}" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="500">${escapeXml(tagline.slice(0, 44))}</text>`
      : ''
  }
</svg>`
}

export function downloadLogoSvg(svgContent: string, filename: string): void {
  const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
