# Stub Build Log

Append-only log of feature activations.

| Date | Page | Status | Notes |
|------|------|--------|-------|
| 2026-06-28 | capture | activated | Camera + gallery upload, multi-select queue, routes to /review for parsing |
| 2026-06-28 | review | activated | Editable parsed fields, confidence flags, confirm saves to IndexedDB, discard removes image |
| 2026-06-28 | entryDetail | activated | Full entry view with edit, duplicate, delete, tax-deductible toggle |
| 2026-06-28 | history | activated | Monthly grouped list with totals and EntryRow navigation |
| 2026-06-28 | categories | activated | Editable categories with totals and default-deductible on new entries |
| 2026-06-28 | search | activated | Text search plus date, category, deductible, and amount filters |
| 2026-06-28 | export | activated | CSV/PDF export with date presets, filters, and preview |
| 2026-06-28 | settings | activated | Currency, tax year, theme, export prefs; account/billing placeholders |
| 2026-06-28 | onboarding | activated | First-run slides, sample receipt, lands in Capture/Review |

## Hardening (manual testing prep)

| Date | Fix | Notes |
|------|-----|-------|
| 2026-06-28 | review parsing | Retry state on failure, manual fields for garbage/non-receipt images, no blank screen |
| 2026-06-28 | capture validation | Reject oversize/unsupported files with friendly errors; skip invalid multi-select files |
| 2026-06-28 | empty states | History, Search, Export, and Categories show helpful empty states |
| 2026-06-28 | category data integrity | Delete reassigns to Uncategorized; rename syncs entries; delete entry removes image |
| 2026-06-28 | data refresh | Reload lists on tab focus; monthly groups sorted by purchase date |
| 2026-06-28 | mobile layout | Overflow clipping at 390px, safe-area bottom nav padding, row truncation |
| 2026-06-28 | export robustness | CSV escapes commas/quotes/newlines; PDF skips missing images gracefully |

## Design system correction (2026-06-28)

| Screen | Status | Notes |
|--------|--------|-------|
| onboarding | restyled | Three paper/ink slides, receipt-tape visual, Get started → Home |
| home | verified | HeroCard, receipt tape, SummaryPanel, empty state, FAB + tabs |
| capture | restyled | Drag-drop zone, styled buttons, validation messages |
| review | restyled | Two-column layout, editable monospace fields, retry/manual fallback |
| entry detail | restyled | Edit/delete/recategorize, sage tax-flag toggle |
| history + tax mode | restyled | Search/filter, tax mode toggle, sage badges, disclaimer |
| export | restyled | HeroCard, accountant line, preview, PDF disclaimer |
| settings | restyled | Profile, categories link, privacy/delete, billing placeholder |
| categories | restyled | EmptyState, paper tokens, shadow cards |
| empty + error states | swept | SearchClient tokens, shared EmptyState across screens |

## Make It Payable (2026-06-28)

| Piece | Status | Notes |
|-------|--------|-------|
| 1.1 vision parsing | done | Vision-LLM API route, OCR fallback, 10/10 fixture tests |
| 1.2 kill dashes | done | Tappable Add tax/note/payment on entry detail |
| 1.3 entry detail | done | Hero header, proof block, icon action buttons |
| 1.4 review polish | done | Field alignment, low-confidence highlights, manual routing |
| 2.3 collections | done | IndexedDB store, /collections UI, entry assignment, export filter |
| 2.4 export hero | done | Collection or date range, category breakdown, full PDF proof |
| 2.1 batch snap | done | Up to 5 receipts, print-in feed animation |
| 2.2 smart categorization | done | Merchant rules store, learns on re-categorize |
| 2.5 value meter | done | Tax-ready total, streak, milestone stamps |
| 2.6 mascot Rollie | done | Empty states, onboarding slide 1, parsing, milestones |
| 2.6 Rollie assistant | done | Always on Home, preset Q&A from receipts, custom questions via API |

## Protections + Insights + Rollie (2026-06-29)

| Piece | Status | Notes |
|-------|--------|-------|
| Protections core | done | Category-based return/warranty estimates on Review + Entry detail, editable, disclaimer |
| Electronics category | done | Added to defaults + keyword matching for warranty-eligible purchases |
| Protections tab | done | `/protections` timeline — open returns + active warranties, sorted by days left |
| Home closing soon | done | Nudge card when return windows expire within 7 days |
| Spending insights | done | `/insights` — logged-only reporting by period, category bars, YTD, deductible split |
| Rollie extensions | done | Protection/deadline context, 3 new preset chips, API grounding for insights |
| Protection detail page | done | `/protection/[id]` time-bar tracking, Edit dates + View receipt actions |
| Consumable hard rule | done | No defaults for dining/gas/groceries or Wendy's-style merchants; hidden from Protections list |

## Protections page redesign (2026-06-30)

| Piece | Status | Notes |
|-------|--------|-------|
| Summary stat cards | done | Closing this week, return windows open, warranties active, recently closed — live from entries |
| Tabs + controls | done | All active / Return / Warranty / Closed with counts; search, closing-this-week pill, sort |
| Desktop table | done | Item, type pill, monospace dates, urgency dot + elapsed progress bar, expandable rows |
| Mobile cards | done | Stacked 2×2 stats, horizontal tabs, card layout per item |
| Inline detail | done | Captured from, window length, timeline marker, remind / view receipt / mark resolved |
| Mark resolved | done | `returnResolvedAt` / `warrantyResolvedAt` — moves to Closed, stops reminders, receipt preserved, reversible |
| Empty states | done | Calm scan prompt when no protections; filtered-empty when search/tab has no matches |

## Home page redesign (2026-06-30)

| Piece | Status | Notes |
|-------|--------|-------|
| Greeting + date header | done | Time-of-day greeting, today’s date, subline |
| Summary tiles (×4) | done | Month / all-time / receipts protected / closing this week → Protections |
| Recent entries | done | Capped at 6, See all → History, row opens entry detail |
| Spending by category | done | Top 5 categories with proportional bars, logged-only caption |
| Closing soon strip | done | 1–2 urgent protections, shared `buildProtectionRows` data, links to Protections |
| Build statement card | done | Conversion card → Export |
| Home↔Protections links | done | `?week=1` and `?row=` query params on Protections page |
