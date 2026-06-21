# PDF Analyzer Web

Client-side web app for PDF page dimension analysis and print cost calculation. All processing happens in the browser — no server uploads, no backend.

## Quick Start

```bash
npm install
npm run dev
```

## Build

```bash
npm run build     # produces dist/ — deploy anywhere (Netlify, Vercel, GitHub Pages, etc.)
npm run preview   # preview the production build locally
```

## Test

```bash
npm test          # 34 unit tests
```

## Architecture

Port of the original Python desktop tool (`script.py` + `gui.py`) to TypeScript:

| Python | TypeScript | Purpose |
|--------|-----------|---------|
| `Config` | `config.ts` | Tolerances, roll widths, pricing |
| `get_page_dimensions()` | `pdf.ts` | PDF parsing via pdfjs-dist |
| `categorize_page_category()` | `categorize.ts` | A4/A3/Custom classification |
| `find_optimal_roll_width()` | `roll.ts` | Roll waste optimization |
| `calculate_price_by_tiers()` | `pricing.ts` | Tiered pricing + cost summary |
| `create_combined_sheet()` | `excel.ts` | SheetJS Excel generation |
| Tkinter GUI | React components | Interactive HTML tables |
