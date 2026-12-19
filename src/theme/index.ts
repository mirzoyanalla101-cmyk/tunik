import { createSystem, defaultConfig, defineConfig } from '@chakra-ui/react'

/**
 * Tunik design tokens.
 * Direction: "premium sober" — calm, honest, clear. Warm paper background,
 * deep ink text, and one accent taken from Yerevan's pink tuff stone.
 */
const config = defineConfig({
  globalCss: {
    'html, body': {
      bg: 'bg.canvas',
      color: 'fg.default',
      fontFeatureSettings: '"kern", "liga"',
    },
    '::selection': { bg: 'tuff.200' },
    '*:focus-visible': {
      outline: '2px solid',
      outlineColor: 'tuff.600',
      outlineOffset: '2px',
    },
    img: { maxW: '100%' },
  },
  theme: {
    breakpoints: { sm: '30em', md: '48em', lg: '64em', xl: '80em', '2xl': '96em' },
    tokens: {
      fonts: {
        heading: {
          value:
            "'Noto Serif Variable', 'Noto Serif Armenian Variable', Georgia, 'Times New Roman', serif",
        },
        body: {
          value:
            "'Noto Sans Variable', 'Noto Sans Armenian Variable', system-ui, -apple-system, 'Segoe UI', sans-serif",
        },
      },
      colors: {
        // Accent: Yerevan tuff
        tuff: {
          50: { value: '#FBF3EF' },
          100: { value: '#F5E2D9' },
          200: { value: '#EAC3B2' },
          300: { value: '#DC9E86' },
          400: { value: '#CB7A5E' },
          500: { value: '#B85E41' },
          600: { value: '#9C4A31' },
          700: { value: '#7D3B28' },
          800: { value: '#5E2D1F' },
          900: { value: '#3F1F16' },
        },
        // Neutrals: warm ink
        ink: {
          50: { value: '#F7F5F1' },
          100: { value: '#EEEAE3' },
          200: { value: '#DED8CE' },
          300: { value: '#C4BCAF' },
          400: { value: '#9C9487' },
          500: { value: '#756E63' },
          600: { value: '#575249' },
          700: { value: '#3E3A34' },
          800: { value: '#2A2723' },
          900: { value: '#1B1917' },
        },
        // Trust / verified
        pine: {
          50: { value: '#EEF6F2' },
          100: { value: '#D3E9DE' },
          500: { value: '#2F7D5B' },
          600: { value: '#256649' },
          700: { value: '#1C4F39' },
        },
      },
      radii: {
        xs: { value: '2px' },
        sm: { value: '4px' },
        md: { value: '6px' },
        lg: { value: '10px' },
        xl: { value: '14px' },
      },
      shadows: {
        xs: { value: '0 1px 2px rgba(27,25,23,0.06)' },
        sm: { value: '0 1px 3px rgba(27,25,23,0.08), 0 1px 2px rgba(27,25,23,0.04)' },
        md: { value: '0 4px 14px rgba(27,25,23,0.08), 0 2px 4px rgba(27,25,23,0.04)' },
        lg: { value: '0 12px 32px rgba(27,25,23,0.12), 0 4px 8px rgba(27,25,23,0.05)' },
      },
    },
    semanticTokens: {
      colors: {
        // colorPalette support (Button colorPalette="tuff" etc.)
        tuff: {
          solid: { value: '{colors.tuff.600}' },
          contrast: { value: '#FFFFFF' },
          fg: { value: '{colors.tuff.700}' },
          muted: { value: '{colors.tuff.100}' },
          subtle: { value: '{colors.tuff.50}' },
          emphasized: { value: '{colors.tuff.200}' },
          focusRing: { value: '{colors.tuff.500}' },
        },
        ink: {
          solid: { value: '{colors.ink.900}' },
          contrast: { value: '#FAF8F4' },
          fg: { value: '{colors.ink.800}' },
          muted: { value: '{colors.ink.100}' },
          subtle: { value: '{colors.ink.50}' },
          emphasized: { value: '{colors.ink.200}' },
          focusRing: { value: '{colors.ink.500}' },
        },
        pine: {
          solid: { value: '{colors.pine.600}' },
          contrast: { value: '#FFFFFF' },
          fg: { value: '{colors.pine.700}' },
          muted: { value: '{colors.pine.100}' },
          subtle: { value: '{colors.pine.50}' },
          emphasized: { value: '{colors.pine.100}' },
          focusRing: { value: '{colors.pine.500}' },
        },
        bg: {
          DEFAULT: { value: '#FAF8F4' },
          canvas: { value: '#FAF8F4' },
          surface: { value: '#FFFFFF' },
          subtle: { value: '{colors.ink.50}' },
          muted: { value: '{colors.ink.100}' },
          inverted: { value: '{colors.ink.900}' },
        },
        fg: {
          DEFAULT: { value: '{colors.ink.900}' },
          default: { value: '{colors.ink.900}' },
          muted: { value: '{colors.ink.600}' },
          subtle: { value: '{colors.ink.500}' },
          inverted: { value: '#FAF8F4' },
        },
        border: {
          DEFAULT: { value: '{colors.ink.200}' },
          default: { value: '{colors.ink.200}' },
          subtle: { value: '{colors.ink.100}' },
          strong: { value: '{colors.ink.300}' },
        },
        accent: {
          DEFAULT: { value: '{colors.tuff.600}' },
          hover: { value: '{colors.tuff.700}' },
          subtle: { value: '{colors.tuff.50}' },
        },
        success: { value: '#2F7D5B' },
        warning: { value: '#B7791F' },
        error: { value: '#B42318' },
        info: { value: '#2B6CB0' },
        status: {
          new: { value: '#2B6CB0' },
          priceDrop: { value: '#2F7D5B' },
          verified: { value: '#256649' },
          promoted: { value: '#9C4A31' },
          sold: { value: '#575249' },
          rented: { value: '#575249' },
        },
      },
    },
    textStyles: {
      display: {
        value: {
          fontFamily: 'heading',
          fontWeight: '500',
          fontSize: { base: '2.25rem', md: '3.5rem' },
          lineHeight: '1.08',
          letterSpacing: '-0.02em',
        },
      },
      h1: {
        value: {
          fontFamily: 'heading',
          fontWeight: '500',
          fontSize: { base: '1.875rem', md: '2.5rem' },
          lineHeight: '1.15',
          letterSpacing: '-0.015em',
        },
      },
      h2: {
        value: {
          fontFamily: 'heading',
          fontWeight: '500',
          fontSize: { base: '1.5rem', md: '1.875rem' },
          lineHeight: '1.2',
          letterSpacing: '-0.01em',
        },
      },
      h3: {
        value: { fontFamily: 'body', fontWeight: '600', fontSize: '1.125rem', lineHeight: '1.35' },
      },
      eyebrow: {
        value: {
          fontFamily: 'body',
          fontWeight: '600',
          fontSize: '0.75rem',
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
        },
      },
      price: {
        value: {
          fontFamily: 'body',
          fontWeight: '650',
          fontVariantNumeric: 'tabular-nums',
          letterSpacing: '-0.01em',
        },
      },
    },
  },
})

export const system = createSystem(defaultConfig, config)
