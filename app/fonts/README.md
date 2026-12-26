# Fonts

The site's four families, committed here so that `npm run build` does not fetch
anything from Google Fonts. Before this folder existed the build downloaded the
same files each time, and failed when that download did.

| Folder | Family | Files |
|---|---|---|
| `newsreader/` | Newsreader (variable, 400 to 600) | latin, latin-ext |
| `instrument-sans/` | Instrument Sans (variable, 400 to 600) | latin, latin-ext |
| `jetbrains-mono/` | JetBrains Mono (variable, 400 to 500) | latin, latin-ext |
| `ibm-plex-sans-arabic/` | IBM Plex Sans Arabic (400, 500, 600, 700) | arabic, latin, latin-ext |

The files are the woff2 subsets Google Fonts serves for these families,
downloaded on 29 November 2026 and renamed. Each family is under the SIL Open
Font License 1.1; its `OFL.txt` sits beside its files.

Subsets that the site has no text in (Cyrillic, Greek, Vietnamese) are left
out. To add one, download its file from the family's Google Fonts stylesheet,
add a `localFont` call with its `unicode-range` in `index.ts`, and add its
variable to the stack in `app/globals.css`.

`index.ts` declares the faces. The fallback faces that hold the layout still
while a font loads are in `app/globals.css`, next to the stacks.
