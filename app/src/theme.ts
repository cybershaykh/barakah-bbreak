// Waqfah design tokens. Keep colors in sync with Palette.kt in modules/waqfah-shield.
//
// Concept: a mihrab arch is the one bold element (the pause itself). Everything else is quiet:
// paper, ink-green type, a little illumination gold. Scripture is set in Amiri, a naskh face close
// to printed mushaf type; the interface is Readex Pro, drawn for Arabic and Latin side by side.

export const colors = {
  ink: '#0E3B32', // mihrab green: primary text, pause background
  inkDeep: '#0A2C25',
  paper: '#F5F2E8', // page background
  sand: '#E6D7B8', // on-dark text, primary action on the pause screen
  gold: '#B8913F', // illumination gold: arch lines, the countdown light, sayings
  mist: '#DDE5DC', // quiet fills and selected states
  muted: '#5E6B66',
  rule: '#DCD5C4', // hairlines
  dawn: 'rgba(230,215,184,0.16)', // the light that rises inside the arch
};

export const fonts = {
  scripture: 'Amiri_400Regular',
  scriptureItalic: 'Amiri_400Regular_Italic',
  ui: 'ReadexPro_400Regular',
  uiMedium: 'ReadexPro_500Medium',
  uiSemiBold: 'ReadexPro_600SemiBold',
};

// Type scale (Readex Pro unless noted). Ratio ~1.25.
export const type = {
  display: { fontFamily: fonts.scripture, fontSize: 34, lineHeight: 44, color: colors.ink },
  title: { fontFamily: fonts.uiMedium, fontSize: 26, lineHeight: 32, color: colors.ink, letterSpacing: -0.3 },
  body: { fontFamily: fonts.ui, fontSize: 16, lineHeight: 24, color: colors.ink },
  small: { fontFamily: fonts.ui, fontSize: 13, lineHeight: 18, color: colors.muted },
} as const;
