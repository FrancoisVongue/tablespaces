# Design Principles

## The medium is the message

The platform publishes recursive 2D maps. The UI must itself feel like a map — structured, navigable, never decorative. Every visual choice should reinforce the idea that the content has shape.

## Warmth, not coldness

The palette is warm (#FAF8F2, #2A2823) — closer to paper and ink than to a tech dashboard. This is intentional. The product is for readers and authors, not sysadmins. Cold grays and blues signal software; warm off-whites signal thought.

## Precision over rounding

- Borders are 0.5px — the thinnest visible line. They structure without asserting.
- Border radius is 4px — enough to soften, not enough to feel playful.
- No shadows. Elevation is expressed through background color shifts (`bg` → `bg-card` → `bg-soft`), not drop shadows.

## Three fonts, three jobs

- **Instrument Serif** is for ideas: titles, display text. It signals that what follows is worth reading.
- **IBM Plex Sans** is for UI: navigation, labels, body. Neutral, readable, invisible when working.
- **IBM Plex Mono** is for data: cell contents, code, metadata. It signals that what's shown is precise and enumerable.

Never use serif for UI chrome. Never use mono for prose. The hierarchy is strict.

## The grid is structural, not decorative

The 28px background grid is at 4.5% opacity — visible on close inspection, invisible at a glance. It echoes the grid nature of projections. It is not a design flourish; it is a conceptual anchor.

## Selection is the primary interaction

The accent color (#2B5FA5 / #6FA3DD dark) appears in exactly two places: the accent dot in eyebrows, and selected cells. Nothing else is blue. This means when something is blue, the reader knows it is selected. Consistency of signal.

## Dashed = outside the system

Rows or cells representing things outside the current scope (kernel space, external systems) use dashed borders and faint text. This is a semantic convention, not a style choice. It must remain consistent across all projections.

## Empty cells are honest

An empty intersection gets an em-dash (`—`) in `text-faint`. Not "N/A", not blank, not a spinner. The dash says: "we checked; nothing is here." Emptiness is information.

## Density signals importance

Cell shading (via metric overlays) is the only way density is expressed. Never vary font size within a cell to show importance. Never bold some cell names and not others. The table structure carries hierarchy; individual cells are equal peers.

## No graphs, no force-directed layouts

This is absolute. The product explicitly rejects graph visualization. If you find yourself reaching for a node-link diagram, you have found a projection that needs two new axes, not a graph.

## One metric at a time

When metric overlays ship: one active metric per view. No multi-metric blending. The reader should never have to decode a combination of hue + size + opacity simultaneously.

## Navigation through breadcrumbs, not back-button

Drilling into a cell fixes two coordinates and opens a sub-projection. The path back is a breadcrumb trail, not browser history. This is semantic navigation through a space, not page navigation.

## Responsive but not mobile-first

The core experience is a split-view table on a wide screen. On mobile, the table collapses to scroll, and panels stack. The mobile experience is acceptable, not primary. Authors and serious readers use desktops.
