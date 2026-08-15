# CourseGrid — Component Overview

A Framer code component that fetches a course catalog and country code from
the assignment API, then renders it as a responsive, paginated grid of
course cards with loading, error, and empty states.

## What it does

1. On mount, fetches `/assignment/course-data` and `/assignment/country-code`
   in parallel.
2. While both requests are in flight, shows a skeleton grid matching the
   real content's shape (same column count, same row count) so there's no
   layout jump once data arrives.
3. Once loaded:
   - Renders each course as a card: name, refundable badge (if applicable),
     description, price, and category.
   - Prices are formatted in INR or USD depending on the resolved country
     code.
   - Cards are laid out in a responsive grid — the column count is
     recalculated from the *container's* measured width (not the browser
     viewport), so it adapts correctly whether the component sits full-width
     or inside a narrow column/sidebar on the canvas.
   - Content is paginated; page size = columns × `rowsPerPage`, so the grid
     always fills complete rows.
4. If the course fetch fails, shows a retry state.
5. If the course list is empty, shows an empty state.
6. If only the country lookup fails, the grid still renders — it silently
   falls back to USD and shows a small notice explaining prices are in USD
   because the region couldn't be confirmed.

## Open / configurable endpoints

These are the parts of the component meant to be tuned per use, either as
Framer property controls (exposed in the panel) or as constants in code
(not yet exposed as controls — flag if you want them promoted).

### Exposed as Framer property controls
| Prop | Type | Default | Controls |
|---|---|---|---|
| `accentColor` | Color | `#0099FF` | Price text, retry button, pagination button borders/text — everywhere the theme needs a brand color. |
| `rowsPerPage` | Number (1–5) | `2` | Rows per page, combined with the live column count to get total page size. |

### Configurable in code, not yet exposed as controls
| Constant | Location | Purpose |
|---|---|---|
| `COLUMN_BREAKPOINTS` | top of file | Container-width thresholds (`mobile: 520`, `tablet: 900`) that decide when the grid switches column counts. |
| `COLUMNS_BY_SIZE` | top of file | The actual column counts per breakpoint (`mobile: 1`, `tablet: 2`, `desktop: 3`). |
| `theme` | top of file | All non-accent colors: `cardBackground`, `cardBorder`, `pageText`, `bodyText`, `mutedText`, `skeletonBase`, `skeletonHighlight`, `badgeBackground`/`badgeText`, `errorText`, plus `radius`/`gap`. |

If it'd help to tune column counts or the theme palette directly from the
Framer panel (rather than editing code), these can be promoted to
`ControlType.Number` / `ControlType.Color` props — just say which ones.

## Key design decisions

**Fallback currency is USD, not INR.**
When the country-code lookup fails, the component defaults display currency
to USD rather than INR. USD is the more neutral fallback for a course
catalog with a potentially global audience — it's the de facto reference
currency internationally, whereas defaulting to INR would assume an
India-specific audience that may not hold for every viewer. The user still
sees a small notice explaining prices are shown in USD because their region
couldn't be confirmed, so the fallback is disclosed rather than silent.

**Column count is driven by the container, not the viewport.**
Using `window.innerWidth` (or CSS viewport media queries) would misjudge
the layout any time this component is embedded somewhere narrower than the
full page — a sidebar, a modal, a split layout. Measuring the container
element directly via `ResizeObserver` keeps the grid accurate regardless of
where it's placed on the canvas.

**Skeleton mirrors the real grid's shape.**
The skeleton renders the same column count and row count (`columns ×
rowsPerPage`) as the eventual real content, so the page doesn't visibly
reflow when loading finishes.

**Country-lookup failure degrades gracefully; course-fetch failure does
not.** Course data is required to render anything meaningful, so its
failure shows a full retry state. Country code is only used for currency
formatting, so its failure is non-blocking — the grid still renders, just
with a disclosed fallback.
