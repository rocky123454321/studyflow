// StudyFlow Premium Design System
// Ultra-Minimalist — Modern Slate & Indigo Palette

export const Colors = {
  // Primary (Strictly for subtle accent details & active indicators)
  primary: '#4F46E5',       // Indigo-600 — key focal points
  primaryLight: '#6366F1',  // Indigo-500 — soft touch feedback
  primaryDark: '#4338CA',   // Indigo-700 — crisp interactions
  primarySoft: '#F5F3FF',   // Indigo-50  — very muted accents

  // Secondary/Support (Sleek tech blue)
  blue: '#2563EB',          
  blueLight: '#3B82F6',     
  blueSoft: '#EFF6FF',      

  // Neutral (Inspired by Vercel/Geist — clean, ink-like hierarchy)
  white: '#FFFFFF',
  gray50: '#FAFAFA',        // Pristine light surface
  gray100: '#F5F5F5',       // Subtle background block
  gray200: '#E5E5E5',       // Clean dividers
  gray300: '#D4D4D4',       
  gray400: '#A3A3A3',       // Placeholder elements
  gray500: '#737373',       // Muted secondary reading text
  gray600: '#525252',       
  gray700: '#404040',       
  gray800: '#262626',       
  gray900: '#171717',       // Pure ink black for bold text

  // Semantic (Desaturated for a professional layout look)
  success: '#10B981',
  successSoft: '#F0FDF4',
  warning: '#F59E0B',
  warningSoft: '#FFFBEB',
  error: '#EF4444',
  errorSoft: '#FEF2F2',
  info: '#06B6D4',
  infoSoft: '#ECFEFF',

  // UI Text Architecture
  textPrimary: '#171717',    // Ink Black for solid structural titles
  textSecondary: '#666666',  // Perfect contrast balance for body descriptions
  textTertiary: '#8E8E93',   // Apple style muted metadata
  textInverse: '#FFFFFF',

  // Layout Canvas
  background: '#FAFAFA',     // Replaced #F8F9FF with a crisp, timeless studio gray
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  border: '#EEEEEE',         // Hairline style borders instead of deep lines
  borderLight: '#F5F5F5',
};

export const Typography = {
  // Font families
  displayFont: 'DMSerifDisplay_400Regular',
  bodyFont: 'PlusJakartaSans_400Regular',
  bodyMedium: 'PlusJakartaSans_500Medium',
  bodySemiBold: 'PlusJakartaSans_600SemiBold',
  bodyBold: 'PlusJakartaSans_700Bold',

  // Font sizes (Clean 4px grid progression)
  xs: 12,
  sm: 14,
  base: 16,
  md: 18,
  lg: 20,
  xl: 24,
  '2xl': 28,
  '3xl': 34,
  '4xl': 40,
  '5xl': 48,
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
  '4xl': 48,
  '5xl': 64,
};

export const BorderRadius = {
  sm: 6,                     // Shorter corner radius for sharp, precise modern cards
  md: 10,
  lg: 14,
  xl: 18,
  '2xl': 24,
  full: 9999,
};

export const Shadow = {
  // Inalis natin ang makulay na colored shadow profile kapalit ng ultra-fine raw shades
  sm: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  lg: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 6,
  },
};