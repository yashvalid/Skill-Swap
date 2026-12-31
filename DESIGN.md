---
name: "Daylight Studio"
product: "SkillSwap"
version: "2.0"
modes:
  persuade: "Landing page — cool porcelain canvas with full-bleed dark studio ink interactive band"
  operate: "Marketplace, Dashboard, Feed, Messaging, Profile, SwapFlow — crisp daylight surfaces"
  read: "Docs, Privacy Policy — 68ch prose measure with sticky navigation"
  theater: "VideoCallModal — dedicated dark theater surface to eliminate glare around live camera feeds"
---

# SkillSwap Design System — Daylight Studio

## Physical Scene & Intent

A maker, developer, musician, or language learner at a desk in daylight or warm evening light — browsing peers, reading 4-week study plans, messaging a partner, and running a 45-minute live video and scratchpad session.

The signature visual grammar of SkillSwap is **bilateral reciprocity**: every exchange has two equal sides — **Teach / Offer (Studio Cobalt)** and **Learn / Seek (Botanical Pine)** — joined by a reciprocal connector.

---

## Color Tokens

All foreground/background pairs meet WCAG AA (`>= 4.5:1` for body text, `>= 3:1` for large text and controls).

### Surfaces
| Token | Value | Role |
|---|---|---|
| `--bg-canvas` | `#F6F7F9` | Primary page canvas (cool porcelain chalk) |
| `--bg-surface` | `#FFFFFF` | Elevated cards, modals, workspace panes |
| `--bg-subtle` | `#EEF1F6` | Recessed wells, segmented tracks, secondary surfaces |
| `--bg-muted` | `#E4E9F1` | Progress tracks and subtle hover fills |
| `--bg-ink` | `#111827` | Architectural dark contrast band (Landing) & dark base |
| `--bg-ink-elevated` | `#1B2436` | Elevated panels inside dark band & VideoCallModal |
| `--bg-ink-deep` | `#0C111B` | Live video viewport canvas |

### Text & Borders
| Token | Value | Role |
|---|---|---|
| `--text-primary` | `#111827` | Headings, primary copy, active labels |
| `--text-secondary` | `#475569` | Body paragraphs, descriptions |
| `--text-muted` | `#5B687D` | Metadata, timestamps, placeholders (WCAG AA on light) |
| `--text-on-dark` | `#F8FAFC` | Primary copy on dark ink / theater surfaces |
| `--text-on-dark-muted` | `#A8B5C9` | Secondary copy on dark surfaces |
| `--border-subtle` | `#E2E8F0` | 1px card hairlines and dividers |
| `--border-strong` | `#CBD5E1` | Input outlines and interactive borders |

### Bilateral Brand & Strict Semantic Roles
| Role | Primary | Hover / Text | Soft Fill | Border |
|---|---|---|---|---|
| **Primary / Teach (Cobalt)** | `#1D4ED8` | `#1E40AF` | `#EFF4FF` | `#BFDBFE` |
| **Reciprocal / Learn (Pine)** | `#0F766E` | `#115E59` | `#EEFBF9` | `#99E6DC` |
| **Success / Verified / Live** | `#047857` | `#10B981` (dot) | `#ECFDF5` | `#A7F3D0` |
| **Warning / Ratings / Pending** | `#B45309` | `#D97706` (star) | `#FFFBEB` | `#FDE68A` |
| **Danger / Destructive ONLY** | `#DC2626` | `#B91C1C` | `#FEF2F2` | `#FECACA` |

> Crimson (`#DC2626`) is reserved strictly for destructive and error states (Decline, Delete, Hang Up, Muted, Camera Off, Errors). Primary CTAs always use Studio Cobalt (`#1D4ED8`).

---

## Typography

Loaded once in `Frontend/index.html` via Google Fonts (`display=swap`):

- **Display & Headings (`--font-display`)**: `Bricolage Grotesque` (weights 500–800), `text-wrap: balance`, tight tracking (`-0.03em` hero, `-0.025em` H1, `-0.02em` H2).
- **UI & Body (`--font-sans`)**: `Figtree` (weights 400–700), `1rem / 1.55` base body, `0.875rem` dense controls, `.prose-measure` (`max-width: 68ch; text-wrap: pretty`).
- **Code & Telemetry ONLY (`--font-mono`)**: `JetBrains Mono` (weights 400–600) strictly for code scratchpads, call timers, timestamps, and tabular numbers (`.tabular-nums`). Never use monospace as a decorative costume on buttons, nav links, roles, or empty states.

---

## Shape, Elevation & Motion

- **Radii**: `12px` (`rounded-xl`) on cards and modals, `8px` (`rounded-lg`) on buttons and inputs, `9999px` (`rounded-full`) on avatars and status pills.
- **Flat structure**: Never nest bordered cards inside bordered cards; use tonal fills (`#F6F7F9`, `#EFF4FF`, `#EEFBF9`) and `1px` dividers (`divide-y divide-[#E2E8F0]`).
- **Shadows**: Soft physical offset shadows only (`0 1px 2px rgba(15, 23, 42, 0.04), 0 4px 12px rgba(15, 23, 42, 0.04)`). No neon halos.
- **Motion**: `150ms` `cubic-bezier(0.2, 0, 0, 1)` on interactive state transitions. `@media (prefers-reduced-motion: reduce)` disables infinite pulse/ping/shimmer loops while preserving instant state feedback.
- **Z-index contract**: `base (0)` / `mobile-nav (90)` / `sticky-nav (100)` / `overlay (200)` / `modal (300)` / `toast (500)`.

---

## Craft Floor & Accessibility Rules

- **No eyebrow/kicker labels above headings** (`FEATURE 1`, `SECTION 2`, `PROTO`, `V2.0`, etc.).
- **No one-sided accent bars** (`border-l-2` on rounded boxes) — use full borders with subtle surface tints.
- **No emojis or Unicode symbols** standing in for icons — use Lucide icons consistently.
- **Keyboard & screen-reader parity**: Global `:focus-visible` ring (`2px solid #1D4ED8`, `2px` offset), linked `<label htmlFor>` on all form controls, `role="dialog" aria-modal="true"` with Escape-key dismissal and `aria-label="Close"` on all modals, `<Link>` / `<button>` for all interactive rows, and `44×44px` minimum mobile touch targets.
