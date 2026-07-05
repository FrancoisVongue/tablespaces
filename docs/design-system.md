# Design System

## Typography

Three fonts, three jobs. Never mix them up.

| Font | Use | Weight |
|---|---|---|
| `Instrument Serif` | Display headings, hero titles | 400 (italic for emphasis) |
| `IBM Plex Sans` | Body, UI labels, navigation | 400, 500, 600 |
| `IBM Plex Mono` | Code, metadata, eyebrows, cell data | 400, 500 |

```html
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet">
```

### Scale

- Hero title: 64px / line-height 1.0 / letter-spacing -0.02em
- Lede: 17px / line-height 1.5
- Body: 15px / line-height 1.6
- Label: 12px
- Eyebrow: 11px mono / letter-spacing 0.12em / uppercase
- Cell name: 13px mono
- Cell meta: 10-11px

## Color Tokens

```css
:root {
  --bg: #FAF8F2;              /* warm off-white, main background */
  --bg-card: #FFFFFF;         /* card / table surface */
  --bg-soft: #F2EFE6;         /* table headers, row headers */
  --text: #2A2823;            /* primary text */
  --text-muted: #6B675E;      /* secondary text, lede */
  --text-faint: #9C988E;      /* disabled, hints, eyebrows */
  --border: rgba(42,40,35,0.10);        /* default borders */
  --border-strong: rgba(42,40,35,0.20); /* card outlines */
  --accent: #2B5FA5;          /* links, selected state */
  --accent-bg: #E6EEF8;       /* selected cell background */
  --accent-border: #6FA3DD;   /* selected cell outline */
  --accent-text: #0F3D7A;     /* text inside selected cell */
  --grid: rgba(42,40,35,0.045); /* background grid lines */
}

@media (prefers-color-scheme: dark) {
  :root {
    --bg: #14120E;
    --bg-card: #1C1A15;
    --bg-soft: #232019;
    --text: #E8E3D5;
    --text-muted: #A6A091;
    --text-faint: #6B675E;
    --border: rgba(232,227,213,0.10);
    --border-strong: rgba(232,227,213,0.22);
    --accent: #6FA3DD;
    --accent-bg: #1A2C46;
    --accent-border: #378ADD;
    --accent-text: #B5D4F4;
    --grid: rgba(232,227,213,0.04);
  }
}
```

## Background Grid

```css
body {
  background-image:
    linear-gradient(var(--grid) 1px, transparent 1px),
    linear-gradient(90deg, var(--grid) 1px, transparent 1px);
  background-size: 28px 28px;
}
```

## Borders

Always `0.5px`. Never `1px`. This is not negotiable.

```css
border: 0.5px solid var(--border);        /* default */
border: 0.5px solid var(--border-strong); /* card outline */
outline: 1.5px solid var(--accent-border); /* selected cell */
```

Border radius: `4px` on cards and tables. Not more.

## Components

### Eyebrow

```html
<p class="eyebrow"><span class="dot"></span>experiment · code maps</p>
```
```css
.eyebrow { font-family: mono; font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--text-faint); }
.dot { display: inline-block; width: 6px; height: 6px; background: var(--accent); border-radius: 50%; }
```

### Matrix Table

- `table-layout: fixed`, `border-collapse: collapse`
- Header cells: `bg-soft`, 11px sans, 500 weight
- Row headers: `bg-soft`, 13px sans, center-aligned
- Data cells: mono 11px, cursor pointer, hover → `bg-soft`
- Selected cell: `accent-bg` + `1.5px accent-border` outline
- "Outside system" rows: `border-style: dashed`, italic, `text-faint`

### Panel

```css
.panel { background: var(--bg-card); border: 0.5px solid var(--border-strong); border-radius: 4px; padding: 14px 16px; }
```

### Sub-table

12px, mono data cells, sans headers, `bg-soft` header background. Empty cells get `text-faint` and an em-dash.

### Footer

```css
.footer { border-top: 0.5px solid var(--border); font-size: 13px; color: var(--text-faint); }
.footer a { border-bottom: 1px solid var(--border-strong); /* no underline, just bottom border */ }
```
