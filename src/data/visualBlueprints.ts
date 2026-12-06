import { DesignData, LogoShape, LogoStyle, LogoSymbol } from '../types/project'

export interface VisualBlueprint {
  id: string
  name: string
  tagline: string
  previewBg: string
  previewCard: string
  previewText: string
  primaryColor: string
  accentColor: string
  themeSupport: DesignData['identity']['themeSupport']
  visualTone: string
  references: string
  brandVoice: string
  surfaceStyle: string
  headingFont: string
  bodyFont: string
  borderRadius: string
  logoStyle: LogoStyle
  logoShape: LogoShape
  logoSymbol: LogoSymbol
}

export const VISUAL_BLUEPRINTS: VisualBlueprint[] = [
  {
    id: 'obsidian-luxury',
    name: 'Obsidian Luxury',
    tagline: 'Escuro elegante com violeta profundo, brilho laranja e alto contraste.',
    previewBg: '#0c0a14',
    previewCard: '#171326',
    previewText: '#f6f4fb',
    primaryColor: '#8b5cf6',
    accentColor: '#f97316',
    themeSupport: 'Automático (Claro/Escuro)',
    visualTone: 'Minimalista premium escuro com acentos violeta, laranja e sinais de status em esmeralda',
    references: 'Linear, Raycast, Vercel',
    brandVoice: 'Direta, confiante e clara em Português do Brasil.',
    surfaceStyle: 'Fundo obsidian profundo (#0c0a14) com cards translúcidos elevados (#171326) e bordas sutis',
    headingFont: 'Plus Jakarta Sans',
    bodyFont: 'Inter',
    borderRadius: '14px para cards, 10px para botões, 999px para badges',
    logoStyle: 'gradient_badge',
    logoShape: 'rounded_square',
    logoSymbol: 'layers',
  },
  {
    id: 'nordic-saas',
    name: 'Nordic Clean SaaS',
    tagline: 'Claro, limpo e corporativo moderno — foco total em leitura e tabelas.',
    previewBg: '#f8fafc',
    previewCard: '#ffffff',
    previewText: '#0f172a',
    primaryColor: '#4f46e5',
    accentColor: '#0ea5e9',
    themeSupport: 'Light-first',
    visualTone: 'Limpo, leve e preciso com espaços generosos, bordas nítidas e azul índigo corporativo',
    references: 'Stripe, Notion, Attio',
    brandVoice: 'Profissional, objetiva e sem jargões desnecessários.',
    surfaceStyle: 'Superfícies brancas puras sobre fundo gelo (#f8fafc) com sombras suaves e linhas 1px',
    headingFont: 'Plus Jakarta Sans',
    bodyFont: 'Inter',
    borderRadius: '12px para cards e painéis, 8px para inputs e botões',
    logoStyle: 'minimal_geo',
    logoShape: 'squircle',
    logoSymbol: 'cube',
  },
  {
    id: 'emerald-fintech',
    name: 'Emerald Fintech',
    tagline: 'Confiança, precisão financeira e indicadores verdes de alta legibilidade.',
    previewBg: '#071312',
    previewCard: '#0e1f1d',
    previewText: '#ecfdf5',
    primaryColor: '#10b981',
    accentColor: '#14b8a6',
    themeSupport: 'Automático (Claro/Escuro)',
    visualTone: 'Sofisticado, confiável e orientado a métricas com verde esmeralda e números tabulares',
    references: 'Wise, Brex, Mercury',
    brandVoice: 'Transparente, segura e orientada a ação.',
    surfaceStyle: 'Cards limpos com acentos em esmeralda, números em tabular-nums e divisores suaves',
    headingFont: 'Space Grotesk',
    bodyFont: 'Inter',
    borderRadius: '14px para cards, 10px para controles',
    logoStyle: 'organic_emblem',
    logoShape: 'shield',
    logoSymbol: 'pulse',
  },
  {
    id: 'cyber-terminal',
    name: 'Cyber DevTools',
    tagline: 'Estética técnica de produto para devs com ciano elétrico e mono.',
    previewBg: '#090d16',
    previewCard: '#111827',
    previewText: '#f1f5f9',
    primaryColor: '#06b6d4',
    accentColor: '#84cc16',
    themeSupport: 'Dark-first',
    visualTone: 'Técnico, rápido e denso na medida certa com detalhes em ciano e tipografia monoespaçada',
    references: 'Supabase, Warp, Resend',
    brandVoice: 'Técnica, concisa e voltada para produtividade.',
    surfaceStyle: 'Grafite escuro (#090d16) com bordas precisas, badges mono e grade sutil no hero',
    headingFont: 'Space Grotesk',
    bodyFont: 'Inter',
    borderRadius: '10px (cantos técnicos precisos)',
    logoStyle: 'tech_grid',
    logoShape: 'hexagon',
    logoSymbol: 'code',
  },
  {
    id: 'warm-editorial',
    name: 'Warm Editorial',
    tagline: 'Acolhedor, humano e editorial — ótimo para agenda, saúde e serviços.',
    previewBg: '#fbf8f3',
    previewCard: '#ffffff',
    previewText: '#1c1917',
    primaryColor: '#ea580c',
    accentColor: '#d97706',
    themeSupport: 'Light-first',
    visualTone: 'Caloroso, acolhedor e orgânico com papel marfim, terracota e contraste confortável',
    references: 'Craft, Airbnb, Calm',
    brandVoice: 'Humana, gentil, próxima e fácil de entender.',
    surfaceStyle: 'Fundo marfim suave (#fbf8f3) com cards brancos quentes e sombras naturais leves',
    headingFont: 'Outfit',
    bodyFont: 'DM Sans',
    borderRadius: '16px (cantos orgânicos acolhedores)',
    logoStyle: 'organic_emblem',
    logoShape: 'circle',
    logoSymbol: 'spark',
  },
  {
    id: 'creative-studio',
    name: 'Rose Creative Studio',
    tagline: 'Expressivo e vibrante com rosa magenta e violeta para apps criativos.',
    previewBg: '#120b18',
    previewCard: '#1d1226',
    previewText: '#fdf2f8',
    primaryColor: '#ec4899',
    accentColor: '#8b5cf6',
    themeSupport: 'Automático (Claro/Escuro)',
    visualTone: 'Criativo, moderno e expressivo com gradientes sutis em magenta e violeta',
    references: 'Framer, Figma, Loom',
    brandVoice: 'Inspiradora, leve e dinâmica.',
    surfaceStyle: 'Superfícies suaves com acentos em gradiente rosa/violeta e microinterações vivas',
    headingFont: 'Outfit',
    bodyFont: 'Inter',
    borderRadius: '16px para cards, 999px para botões pill e tags',
    logoStyle: 'gradient_badge',
    logoShape: 'squircle',
    logoSymbol: 'flame',
  },
]

export const QUICK_COLOR_PALETTES: { name: string; primary: string; accent: string }[] = [
  { name: 'Violeta & Laranja', primary: '#8b5cf6', accent: '#f97316' },
  { name: 'Índigo & Ciano', primary: '#4f46e5', accent: '#0ea5e9' },
  { name: 'Esmeralda & Teal', primary: '#10b981', accent: '#14b8a6' },
  { name: 'Ciano & Lima', primary: '#06b6d4', accent: '#84cc16' },
  { name: 'Terracota & Âmbar', primary: '#ea580c', accent: '#f59e0b' },
  { name: 'Rosa & Violeta', primary: '#ec4899', accent: '#8b5cf6' },
]

export const QUICK_FONT_PAIRINGS: { label: string; heading: string; body: string }[] = [
  { label: 'Plus Jakarta + Inter', heading: 'Plus Jakarta Sans', body: 'Inter' },
  { label: 'Space Grotesk + Inter', heading: 'Space Grotesk', body: 'Inter' },
  { label: 'Outfit + DM Sans', heading: 'Outfit', body: 'DM Sans' },
  { label: 'Geist + Geist', heading: 'Geist', body: 'Geist' },
  { label: 'Inter + JetBrains Mono', heading: 'Inter', body: 'Inter' },
]
