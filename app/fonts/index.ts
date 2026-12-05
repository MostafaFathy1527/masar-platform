import localFont from 'next/font/local'

// The four OFL families, served from files committed under app/fonts/, so the
// build makes no network request for them. Each family is the same set of
// woff2 files Google Fonts serves, one per script subset, and every subset is
// its own @font-face with the same unicode-range Google declares: the browser
// downloads a subset only when the page has a character in it.
//
// next/font/local gives each call its own family name, so a family here is
// two or three calls, and app/globals.css lists them in one font-family stack.
// The metric-matched fallback faces ("Newsreader Fallback" and the others) are
// declared by hand in app/globals.css with the values next/font/google
// produced, so the text does not move when the web font arrives.
//
// Subsets kept: latin, latin-ext (the ā in Masār lives there) and arabic.
// Sources and licences: app/fonts/README.md.
//
// The unicode-range of each subset is repeated in full in every call because
// the font loader accepts only literal values. They are Google's ranges for
// latin, latin-ext and arabic.

// Preloading is kept for the faces the first screen paints with, exactly as
// before: Newsreader and Instrument Sans latin, and Plex Arabic arabic + latin.
// Lighthouse's simulated slow-4G load counts every preloaded file on the
// critical path, so each extra one pushes LCP back (measured 23/11).

const newsreader = localFont({
  src: './newsreader/newsreader-latin-variable.woff2',
  weight: '400 600',
  style: 'normal',
  variable: '--font-newsreader',
  display: 'swap',
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD' }],
})
const newsreaderExt = localFont({
  src: './newsreader/newsreader-latin-ext-variable.woff2',
  weight: '400 600',
  style: 'normal',
  variable: '--font-newsreader-ext',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF' }],
})

const instrument = localFont({
  src: './instrument-sans/instrument-sans-latin-variable.woff2',
  weight: '400 600',
  style: 'normal',
  variable: '--font-body',
  display: 'swap',
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD' }],
})
const instrumentExt = localFont({
  src: './instrument-sans/instrument-sans-latin-ext-variable.woff2',
  weight: '400 600',
  style: 'normal',
  variable: '--font-body-ext',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF' }],
})

const jetbrains = localFont({
  src: './jetbrains-mono/jetbrains-mono-latin-variable.woff2',
  weight: '400 500',
  style: 'normal',
  variable: '--font-mono-face',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD' }],
})
const jetbrainsExt = localFont({
  src: './jetbrains-mono/jetbrains-mono-latin-ext-variable.woff2',
  weight: '400 500',
  style: 'normal',
  variable: '--font-mono-face-ext',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF' }],
})

const plexArabic = localFont({
  src: [
    { path: './ibm-plex-sans-arabic/ibm-plex-sans-arabic-arabic-400.woff2', weight: '400', style: 'normal' },
    { path: './ibm-plex-sans-arabic/ibm-plex-sans-arabic-arabic-500.woff2', weight: '500', style: 'normal' },
    { path: './ibm-plex-sans-arabic/ibm-plex-sans-arabic-arabic-600.woff2', weight: '600', style: 'normal' },
    { path: './ibm-plex-sans-arabic/ibm-plex-sans-arabic-arabic-700.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-plex-arabic',
  display: 'swap',
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0600-06FF, U+0750-077F, U+0870-0891, U+0897-08E1, U+08E3-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FE74, U+FE76-FEFC, U+102E0-102FB, U+10E60-10E7E, U+10EC2-10EC7, U+10EC9-10EEE, U+10EF0-10EFF, U+1EE00-1EE03, U+1EE05-1EE1F, U+1EE21-1EE22, U+1EE24, U+1EE27, U+1EE29-1EE32, U+1EE34-1EE37, U+1EE39, U+1EE3B, U+1EE42, U+1EE47, U+1EE49, U+1EE4B, U+1EE4D-1EE4F, U+1EE51-1EE52, U+1EE54, U+1EE57, U+1EE59, U+1EE5B, U+1EE5D, U+1EE5F, U+1EE61-1EE62, U+1EE64, U+1EE67-1EE6A, U+1EE6C-1EE72, U+1EE74-1EE77, U+1EE79-1EE7C, U+1EE7E, U+1EE80-1EE89, U+1EE8B-1EE9B, U+1EEA1-1EEA3, U+1EEA5-1EEA9, U+1EEAB-1EEBB, U+1EEF0-1EEF1' }],
})
const plexArabicLatin = localFont({
  src: [
    { path: './ibm-plex-sans-arabic/ibm-plex-sans-arabic-latin-400.woff2', weight: '400', style: 'normal' },
    { path: './ibm-plex-sans-arabic/ibm-plex-sans-arabic-latin-500.woff2', weight: '500', style: 'normal' },
    { path: './ibm-plex-sans-arabic/ibm-plex-sans-arabic-latin-600.woff2', weight: '600', style: 'normal' },
    { path: './ibm-plex-sans-arabic/ibm-plex-sans-arabic-latin-700.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-plex-arabic-latin',
  display: 'swap',
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD' }],
})
const plexArabicLatinExt = localFont({
  src: [
    { path: './ibm-plex-sans-arabic/ibm-plex-sans-arabic-latin-ext-400.woff2', weight: '400', style: 'normal' },
    { path: './ibm-plex-sans-arabic/ibm-plex-sans-arabic-latin-ext-500.woff2', weight: '500', style: 'normal' },
    { path: './ibm-plex-sans-arabic/ibm-plex-sans-arabic-latin-ext-600.woff2', weight: '600', style: 'normal' },
    { path: './ibm-plex-sans-arabic/ibm-plex-sans-arabic-latin-ext-700.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-plex-arabic-latin-ext',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF' }],
})

/** The class names that put every font variable on <html>. */
export const FONT_VARIABLES = [
  newsreader,
  newsreaderExt,
  instrument,
  instrumentExt,
  jetbrains,
  jetbrainsExt,
  plexArabic,
  plexArabicLatin,
  plexArabicLatinExt,
]
  .map((font) => font.variable)
  .join(' ')
