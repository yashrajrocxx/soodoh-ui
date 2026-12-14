# soodoh — Design System & UI Engineering Guide (`design.md`)

> **Purpose:** Complete, authoritative design-system specification for coding agents editing existing screens or inventing new components, views, popovers, dialogs, and micro-interactions in **soodoh** (Soodoh Work / Soodoh Code). Follow every token, rule, and blueprint below so every new element looks and behaves as if designed by the original system author in both **Light** and **Dark** themes across **Phone**, **Tablet**, and **Desktop**.

---

## 1. Design Philosophy & Aesthetic Identity

soodoh uses a **warm editorial minimalist** aesthetic built on quiet neutral paper/obsidian surfaces, hairline structural dividers, restrained typography, and a single high-signal accent (**Soodoh Orange `#fa500f`**) reserved for brand identity, active selections, caret, and primary indicators.

### Core Visual Principles
1. **Quiet Surfaces, Sharp Hierarchy:** Avoid heavy drop shadows on static layout containers, neon glows, gradients on cards, or pill-badge clutter. Depth comes from subtle tonal surface shifts (`--bg-sidebar` vs `--bg-subtle` vs `--bg-card`) and hairline borders (`0.5px` or `1px`).
2. **Dual-Theme First (Light & Dark Parity):** Never hardcode light-only or dark-only backgrounds/text (e.g. `bg-white`, `text-black`, `bg-neutral-900`). Always use semantic CSS custom properties (`var(--bg-*)`, `var(--text-*)`, `var(--border-*)`, `var(--state-*)`).
3. **Hover-Revealed Chrome (Zero Resting Clutter):** Secondary row actions (`Pin`, `⋮` 3-dot menus, `+` quick-add buttons, filter triggers, section collapse chevrons, message edit/copy/delete bars) MUST remain invisible at rest (`opacity-0`) and reveal only on mouse hover (`group-hover:opacity-100`), keyboard focus (`focus-within:opacity-100`), or while their associated menu is open.
4. **No Unrequested Marketing Chrome:** Never re-introduce `Upgrade to Pro` banners/buttons anywhere in the sidebar, header, or modals. Keep the sidebar brand header static (`soodoh` text + orange `SoodohMark` — never a dropdown button).
5. **Responsive Discipline:** Every page, dropdown, popover, table, and modal must fit within `375px–390px` phones, `768px–1024px` tablets, and `1280px–1440px+` desktops with **zero horizontal overflow** (`scrollWidth <= innerWidth`) and **zero viewport-edge clipping**.

---

## 2. Tech Stack & Styling Architecture

- **Framework:** React + TypeScript + Vite
- **CSS:** Tailwind CSS v4 (`@import "tailwindcss";`) in `src/css/styles.css`
- **Dark Mode Strategy:** Class-based via `@custom-variant dark (&:where(.dark, .dark *));` synchronized on `<html>` (`class="dark"` or `class="light"` + `style="color-scheme: dark | light"`).
- **Icons:** `lucide-react` (standard stroke widths: `1.6`–`1.75`) + bespoke inline SVGs in `src/components/SoodohIcons.tsx` (`SoodohMark`, `AppsGridIcon`, `ContextNodesIcon`, `TemporaryChatIcon`, `GoogleCalendarIcon`, `SendArrowIcon`, `CodeModelCubeIcon`).
- **Animation:** CSS transitions (`cubic-bezier(0.22, 1, 0.36, 1)`), `.animate-soodoh-fade` keyframe, and `motion/react` (`AnimatePresence` + `motion.div`/`motion.aside`) for mount/unmount accordions, mobile drawer, and slide carousels.
- **Rule:** Use Tailwind utility classes and CSS custom properties only. Do not create separate per-component CSS files or inline style hacks (except dynamic computed pixel positions like sidebar width, context indicator `translateY`, or `fixed` context-menu coordinates).

---

## 3. Complete Design Token Reference (`src/css/styles.css`)

### 3.1 Surface & Background Tokens

| Token | Light Mode | Dark Mode | Role & Usage |
| :--- | :--- | :--- | :--- |
| `--bg-sidebar` | `#f8f8f4` | `#131314` | Primary sidebar background & mobile offcanvas drawer |
| `--bg-sidebar-subtle` | `#f3f2ed` | `#0c0c0d` | Recessed track behind Work/Code segmented tabs, progress tracks, subtle icon tiles |
| `--bg-sidebar-tabs` | `#fbfbf8` | `#1f1f21` | Active sliding thumb inside the Work/Code segmented switcher |
| `--bg-subtle` | `#fbfbf8` | `#181819` | Primary app canvas background (`<body />`, `<main />`, Settings content pane) |
| `--bg-default` | `#ffffff` | `#161617` | Elevated content cards on canvas (Apps, Extensions, Scheduled, Knowledge get-started cards, mobile Library cards, empty-state boxes) |
| `--bg-card` | `#ffffff` | `#222224` | Floating surfaces: Chat composer card, all dropdowns/popovers/menus, dialogs/modals, Settings section cards |
| `--bg-settings-nav` | `#f4f4f0` | `#131314` | Settings dialog left rail (desktop) / top header strip (mobile) and mono User ID pill |
| `--bg-input` | `#ffffff` | `#1b1b1d` | Standard bordered text inputs, textareas, and `<select>` controls |
| `--bg-input-soft` | `#ecece7` | `#202023` | Borderless/soft-filled search inputs & filter/sort triggers (Skills, Connectors, Libraries, Project search, Settings search) |
| `--bg-user-bubble` | `#f1f1ec` | `#242426` | User message bubble (`rounded-3xl`) inside active conversations |

### 3.2 Border & Hairline Divider Tokens

| Token | Light Mode | Dark Mode | Role & Usage |
| :--- | :--- | :--- | :--- |
| `--border-default` | `#e5e5e1` | `#272729` | Primary hairline borders (`0.5px` or `1px`) on sidebar edge, cards, menus, separators, table rows |
| `--border-darker` | `#d4d4cf` | `#3a3a3e` | Form input borders, focus rings (`focus-visible:ring-[var(--border-darker)]`), card hover borders, floating context menu frames |
| `--basic-gray-alpha-4` | `rgba(24, 24, 23, 0.055)` | `rgba(255, 255, 255, 0.07)` | Ultra-subtle vertical tree guide rail in sidebar Context accordion |
| `--basic-gray-alpha-8` | `rgba(24, 24, 23, 0.09)` | `rgba(255, 255, 255, 0.12)` | Subtle alpha borders on translucent chips/overlays |

### 3.3 Interactive State Tokens

| Token | Light Mode | Dark Mode | Role & Usage |
| :--- | :--- | :--- | :--- |
| `--state-ghost-hover` | `rgba(24, 24, 23, 0.05)` | `rgba(255, 255, 255, 0.065)` | Hover fill for ghost buttons, nav links, list rows, menu items, suggestion rows |
| `--state-ghost-press` | `rgba(24, 24, 23, 0.085)` | `rgba(255, 255, 255, 0.11)` | Pressed/active fill for ghost icon buttons (e.g. open Project 3-dot trigger) |
| `--state-soft` | `#ebebe8` | `#222224` | Active nav row fill, active tab pill (`My Skills`, `Chats`), secondary buttons (`Import`, `Index website`, `Disconnect`) |
| `--state-soft-hover` | `#e1e1dc` | `#2d2d30` | Hover state for `--state-soft` surfaces and off-state switch tracks |
| `--state-primary` | `#141413` | `#f4f4f5` | High-contrast monochrome primary CTA (`New skill`, `New connector`, `New library`, `Update profile`, active Send button) |
| `--state-primary-hover` | `#2a2a28` | `#e2e2e5` | Hover state for `--state-primary` buttons |
| `--state-disabled` | `#e6e6e3` | `#323235` | Disabled Send button and inactive controls |

### 3.4 Typography Color Tokens

| Token | Light Mode | Dark Mode | Role & Usage |
| :--- | :--- | :--- | :--- |
| `--text-default` | `#1a1a19` | `#f3f3f4` | Primary headings, body copy, active labels, icon foregrounds |
| `--text-inverted` | `#ffffff` | `#141413` | Text/icons inside `--state-primary` buttons |
| `--text-subtle` | `#5c5c58` | `#d1d1d4` | Secondary descriptions, suggestion rows, section group titles, inactive tab labels, form labels |
| `--text-muted` | `#7c7c76` | `#8e8e93` | Helper subtitles, metadata, timestamps, sidebar section headers (`Projects`, `Chats`), placeholders, muted icons |
| `--text-hint` | `#9e9e97` | `#737378` | Disabled icons, subtle inline hints, keyboard shortcut hints (`Enter`), muted timestamps |

### 3.5 Brand, Semantic & Accent Tokens

| Token / Value | Light Mode | Dark Mode | Role & Usage |
| :--- | :--- | :--- | :--- |
| `--brand-500` (`#fa500f`) | `#fa500f` | `#fa500f` | Primary brand accent: SoodohMark, active Context rail indicator, textarea caret, selected checkmarks, active pin/temp-chat icon, progress fill, Settings switch ON, text selection (`bg-[#fa500f]/15`) |
| Brand hover | `#e3470c` | `#e3470c` | Hover on orange accent buttons (e.g. `Save schedule`) |
| `--secondary-200` | `#ebeadf` | `#4a4a4e` | Warm stone avatar background in Sidebar & AccountMenu |
| Avatar warm stone (Settings) | `#E8E1D7` (text `#1a1a19`) | `#E8E1D7` (text `#1a1a19`) | High-contrast warm sand avatar tile in SettingsDialog |
| `--switch-on` / `--switch-knob-on` | `#1ea85f` / `#ffffff` | `#22b567` / `#141416` | Toggle switches on Skills rows (emerald green active state) |
| Destructive / Danger | `#dc2626` (hover `#b91c1c`) / text `#ef4444` | `#dc2626` (hover `#b91c1c`) / text `#ef4444` | Danger zone buttons, Delete menu hover (`hover:bg-[#ef4444]/10 hover:text-[#ef4444]`), form validation errors |
| Warning / Needs Attention | `#f59e0b` (tint `#f59e0b/15`) | `#f59e0b` (tint `#f59e0b/15`) | Connector reconnect badge & warning dot |
| Success confirmation | `#22c55e` / `emerald-600` | `#22c55e` / `emerald-400` | Copied checkmarks, `Saved to workspace`, `Profile updated` |

### 3.6 Knowledge & Special Context Tokens

| Token | Light Mode | Dark Mode | Role & Usage |
| :--- | :--- | :--- | :--- |
| `--bg-knowledge-blue` | `#eef4fc` | `#0f1722` | Knowledge intro carousel banner & get-started card hero headers |
| `--border-knowledge-blue` | `#dce7f7` | `#182334` | Hairline border framing Knowledge blue surfaces |
| `--bg-knowledge-card` | `#ffffff` | `#101012` | Preview sheet elevated inside Knowledge intro slides |
| `--bg-knowledge-tile` | `#ffffff` | `#0c0d10` | App/icon tiles centered inside Knowledge get-started headers |
| `--bg-knowledge-btn` | `#dfe9f7` | `#242b38` | `Learn more` button inside Knowledge carousel |
| `--bg-badge-blue` | `#dbeafe` | `rgba(37, 99, 235, 0.24)` | `Preview` status badge fill |
| `--text-badge-blue` | `#2563eb` | `#60a5fa` | `Preview` status badge text |

---

## 4. Elevation, Shadows & Custom Utility Classes

Define and reuse the CSS utility classes in `src/css/styles.css`:

| Class | Purpose & Visual Effect |
| :--- | :--- |
| `.soodoh-composer-shadow` | Layered soft-ambient shadow + `1px` inset hairline ring on resting Chat Composer card (distinct Light & Dark recipes). |
| `.soodoh-composer-shadow-focus` | Stronger crisp border ring (`rgba(24,24,23,0.14)` light / `#424246` dark) + deeper lift when composer textarea is focused. |
| `.soodoh-segmented-active` | Micro-elevation (`0 1px 2px` + `0.5px` inset ring) on the sliding `Work`/`Code` segmented thumb. |
| `.soodoh-send-disabled` | Subtle recessed bevel (`inset 0 1px 0` highlight + `0.5px` ring) on the disabled Send button. |
| `.soodoh-scrollbar` | Custom thin `6px` transparent-track scrollbar with subtle pill thumb (`rgba(24,24,23,0.12)` light / `rgba(255,255,255,0.14)` dark). Apply to every scrollable region. |
| `.animate-soodoh-fade` | `160ms cubic-bezier(0.16, 1, 0.3, 1)` subtle upward fade (`translateY(4px) -> 0`). Automatically disabled under `@media (prefers-reduced-motion: reduce)`. Apply to popovers, dropdowns, modals, and toasts. |

### Popover & Modal Shadows (Tailwind Utilities)
- **Composer Popovers (Model Selector, `+` Tools):**
  `shadow-[0_12px_32px_-8px_rgba(15,23,42,0.18),0_2px_8px_rgba(15,23,42,0.06)] dark:shadow-[0_16px_36px_-8px_rgba(0,0,0,0.6)]`
- **Account Menu Popover:**
  `shadow-[0_6px_24px_-4px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] dark:shadow-[0_10px_30px_-4px_rgba(0,0,0,0.5)]`
- **Settings Dialog:**
  `shadow-[0_24px_64px_-16px_rgba(15,23,42,0.22)] dark:shadow-[0_24px_64px_-16px_rgba(0,0,0,0.65)]`
- **Standard Menus & Modals:** `shadow-xl` (small dropdowns) / `shadow-2xl` (modals & floating context menus).
- **Modal Backdrops:** `bg-black/50 backdrop-blur-[2px]` (standard dialogs) or `bg-black/25 dark:bg-black/55 backdrop-blur-[2px]` (Settings dialog) or `bg-black/55 backdrop-blur-[1px]` (mobile sidebar scrim).

---

## 5. Typography System

### Font Families (`index.html` & `src/css/styles.css`)
- **UI Sans (`--font-inter`):** `'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif` (loaded weights: `400, 500, 600, 700`).
- **Monospace (`--font-mono`):** `'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace` (loaded weights: `400, 500`). Use for User IDs, slash commands (`/summarize`), code blocks, and numeric counters (`font-mono tabular-nums`).

### Type Scale & Hierarchy

| Role | Classes | Notes |
| :--- | :--- | :--- |
| **Landing Hero Greeting** | `text-[26px] leading-[32px] sm:text-[30px] sm:leading-[36px] tracking-[-0.02em] font-normal text-balance` | Deliberately `font-normal` (400), never heavy bold. |
| **Workspace Page H1** (`Skills`, `Connectors`, `Libraries`, `Knowledge`, `Apps`, `Scheduled`, `Instructions`, `Agents`, `Extensions`) | `text-[24px] leading-8 font-medium tracking-[-0.015em] text-[var(--text-default)]` | Pair with `mt-1 text-[13.5px] text-[var(--text-muted)]` subtitle. |
| **Project Title H1** | `text-[26px] sm:text-[30px] leading-tight font-medium tracking-[-0.015em]` | Below `size-7` folder icon. |
| **Carousel / Empty-State H2** | `text-[20px] sm:text-[22px] leading-7 font-semibold tracking-[-0.015em]` (carousel) or `text-2xl leading-8 font-medium` (project empty state) | — |
| **Dialog / Modal Title** | `text-base font-semibold text-[var(--text-default)]` (`text-base sm:text-lg` in Settings) | — |
| **Card Section Title** | `text-[15px] font-semibold text-[var(--text-default)]` | Used in Settings cards. |
| **Brand Title (`soodoh`)** | `text-[15px] leading-5 font-medium text-[var(--text-default)]` | Static `<span>`, never a clickable dropdown button. |
| **Chat Message Body** | `text-[15px] leading-[1.45]` (user bubble) / `text-[15px] leading-[1.6]` (assistant prose) | Assistant headings `text-[15.5px] font-semibold`. |
| **Composer Input** | `text-[14px] sm:text-[15px] leading-[22px]` | Caret color: `caret-[#fa500f]`. |
| **Sidebar Nav / List Row** | `text-[13.5px] leading-5 font-normal` | Primary items, Projects, Chats, Work/Code tabs (`font-medium`). |
| **Menu Item / Button** | `text-sm` or `text-[13.5px] font-medium` (headers/CTAs) / `text-[13px]` (dropdown items) / `text-xs font-medium` (compact card buttons) | — |
| **Section Group Label** | `text-xs font-medium text-[var(--text-muted)]` (sidebar) or `text-[13px] font-medium` (`text-[var(--text-subtle)]` label + `text-[var(--text-muted)]` count) | — |
| **Micro Label / Badge / Header** | `text-[11px]` or `text-[10.5px] font-medium text-[var(--text-muted)]` | Popover section headers (`Select model`, `Tools`), model tier badges (`Instant`, `Balanced`, `Deep`, `Thorough`). |

---

## 6. Layout Architecture, Breakpoints & Z-Index Stack

### 6.1 App Shell (`src/App.tsx`)
- Root container: `flex h-dvh w-dvw overflow-hidden bg-[var(--bg-subtle)] text-[var(--text-default)]`.
- Uses `h-dvh` (dynamic viewport height) everywhere — **never `h-screen`** — so mobile browser toolbars never clip bottom sticky composers or dialogs.
- **Desktop/Tablet Sidebar (`>= md` / `768px`):**
  - Default width: `240px` (`SIDEBAR_DEFAULT_WIDTH`), draggable resize between `208px` (`SIDEBAR_MIN_WIDTH`) and `360px` (`SIDEBAR_MAX_WIDTH`).
  - Smooth collapse/expand via `width` transition on the spacer wrapper + `translate-x` GPU transform on the fixed `<aside>` (`duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]`, disabled during drag with `isResizing ? 'transition-none' : ...`).
  - Right hairline divider rendered via `after:w-[0.5px] after:bg-[var(--border-default)]`.
- **Mobile Sidebar Drawer (`< md` / `< 768px`):**
  - Offcanvas `motion.aside` (`w-[240px] max-w-[82vw]`) sliding from `-100%` to `0` (`0.22s ease-[0.22,1,0.36,1]`) over a `bg-black/55 backdrop-blur-[1px]` scrim.
  - Includes a **mobile-only (`md:hidden`)** `Help Center` button pinned at the bottom of the footer below a `border-t` divider.
- **Top Floating Header (`MainCanvas.tsx`):**
  - Fixed height `h-[52px]`, `pointer-events-none` outer shell with `pointer-events-auto` control clusters so scrollbars and canvas content flow seamlessly underneath.
  - Left cluster: Mobile sidebar toggle (`md:hidden`), desktop expand-sidebar button (only when `sidebarCollapsed`), and active conversation title dropdown.
  - Right cluster: `Pin` + `Share` (active conversation) OR `TemporaryChatIcon` dashed speech bubble (Work landing only).

### 6.2 Page Width & Padding Standards

| Surface Type | Max Width | Responsive Padding |
| :--- | :--- | :--- |
| **Chat Landing & Active Thread** | `max-w-[50.625rem]` (`810px`) | Landing: `px-4 sm:px-6 pt-[56px] pb-6`; Thread: `px-4 sm:px-8 pt-[72px] sm:pt-[86px] pb-32` |
| **Project Detail View** | `max-w-[50.625rem]` (`810px`) | `px-4 sm:px-6` with sticky bottom composer (`-mx-4 sm:-mx-6 px-4 pb-5 pt-1` + top gradient fade `before:bg-[linear-gradient(to_top,var(--bg-subtle),transparent)]`) |
| **Workspace Management Pages** (`Skills`, `Connectors`, `Libraries`, `Knowledge`, `Apps`, `Extensions`, `Scheduled`, `Instructions`, `Agents`) | `max-w-[1024px]` | `mx-auto w-full max-w-[1024px] px-4 sm:px-6 lg:px-10 pt-[56px] sm:pt-[52px] pb-16` |
| **Settings Dialog** | `max-w-[62rem]` (`992px`) | Mobile: full-bleed `h-dvh rounded-none border-0`; Tablet+: `sm:h-[86vh] md:max-h-[82vh] sm:rounded-2xl` |

### 6.3 Responsive Breakpoints

| Breakpoint | Width | Key Layout Changes |
| :--- | :--- | :--- |
| **Default (Phone)** | `< 640px` (`375px–430px`) | Full-bleed mobile Settings sheet; edge-to-edge composer popovers (`left-0 right-0 w-full`); icon-only model trigger (`< 430px` via `min-[430px]:hidden`); Libraries renders stacked mobile cards (`sm:hidden`); Skill rows stack name over 1-line description; Knowledge carousel shows horizontal pagination dots at bottom; page headers stack title above buttons; full-width submit buttons (`w-full sm:w-auto`). |
| **`min-[430px]`** | `>= 430px` | Model selector trigger switches from icon-only (`Zap`/`Sparkles`/`Brain`/`Globe`) to text label (`Fast`, `Large`, `Reasoning`, `Research`). |
| **`sm:`** | `>= 640px` | Composer popovers right/left-align (`sm:w-[312px]` / `sm:w-72`); Libraries switches to 5-column table; Skills rows become single-line (`sm:h-14 sm:flex-row`); Connectors Search + Sort/Filter sit on one row; Settings dialog adopts rounded card frame (`sm:rounded-2xl`). |
| **`md:` (Tablet)** | `>= 768px` | Docked resizable sidebar replaces mobile drawer; mobile `Help Center` button hides; AccountMenu submenus switch from inline expandable accordions to right-side hover flyouts (`md:absolute md:left-full`); SettingsDialog switches from top horizontal scrollable tab strip to 2-column left rail (`md:w-[208px] lg:w-[220px]`); Connectors switches to 2-column grid (`md:grid-cols-2`); Knowledge carousel switches to 12-column horizontal split (`md:h-[280px]`) with right-edge vertical pagination dots. |
| **`lg:` (Desktop)** | `>= 1024px` | Full generous page padding (`lg:px-10`) and wider Settings rail (`lg:w-[220px]`). |

### 6.4 Z-Index Layer Hierarchy

| Layer | Class | Components |
| :--- | :--- | :--- |
| Canvas & sticky elements | `z-10`–`z-20` | Active sliding indicators, carousel controls, top-right close buttons |
| Sticky headers & composers | `z-30` | `MainCanvas` top bar, `ProjectView` sticky composer, Settings search dropdown |
| Docked sidebar & in-page menus | `z-40` | Fixed desktop `<aside>`, slash command palette, `Import`/`Sort`/`Filter`/`Scope` menus |
| Popovers, Modals & Mobile Drawer | `z-50` | Composer Model Selector & `+` Tools popover, AccountMenu + flyouts, SearchModal, SettingsDialog, CRUD modals, Mobile offcanvas drawer, Toast notices |
| Portal/Fixed Sidebar Context Menus | `z-[60]` | `fixed` Project & Chat 3-dot context menus that must float cleanly across the sidebar hairline boundary |

---

## 7. Spacing, Radius & Sizing Rhythm

### Border Radii
- **Micro / Inline badges & code pills:** `rounded` (`4px`), `rounded-[4px]` (logo tile), `rounded-[5px]` (Work/Code active thumb, `Preview` badge)
- **Standard interactive controls (buttons, inputs, nav rows, tabs, icon buttons):** `rounded-md` (`6px`)
- **Menu items, form inputs inside modals, avatar tiles, Settings cards:** `rounded-lg` (`8px`)
- **Floating cards, composer, popovers, dropdown menus, feature cards:** `rounded-xl` (`12px`)
- **Dialogs & Modals:** `rounded-2xl` (`16px`) (full-bleed `rounded-none sm:rounded-2xl` for mobile sheets)
- **User chat bubble:** `rounded-3xl` (`24px`)
- **Switches, scroll-to-bottom button, pagination dots, scrollbars:** `rounded-full`

### Standard Component Heights
- **Small action icon button (sidebar row hover action):** `size-5` (`20px`) or `size-6` (`24px`)
- **Standard icon button (top bar, composer actions, close `X`):** `size-8` (`32px`) (modal close `X`: `size-7`)
- **Sidebar nav row / Tab button / Compact button:** `h-8` (`32px`)
- **Page header CTA (`New skill`, `Import`, `New library`):** `h-8.5` (`34px`)
- **Primary form button / Mobile footer button / Select:** `h-9` (`36px`)
- **Search bar / Filter trigger / Settings text input:** `h-[38px]`
- **Sidebar & MainCanvas top header bar:** `h-[52px]`
- **Single-row Work composer:** `min-h-[56px]`
- **Skills list row:** `min-h-14` (`56px`)
- **Touch-friendly suggestion row:** `min-h-11 sm:min-h-9` (`44px` phone, `36px` tablet/desktop)

---

## 8. Motion & Interaction Contract

### 8.1 Timing & Easing Curves
- **Layout & Sliding Transforms** (sidebar collapse, drawer slide, Work/Code thumb, Context active bar): `duration-200` (`200ms–220ms`) with `ease-[cubic-bezier(0.22,1,0.36,1)]` and `will-change-transform`.
- **Popovers, Menus & Modals:** `.animate-soodoh-fade` (`160ms cubic-bezier(0.16, 1, 0.3, 1)`).
- **Color, Hover & Opacity Transitions:** `transition-colors` / `transition-opacity duration-150`.
- **Tactile Press Feedback:** `active:scale-[97%]` (icon buttons) or `active:scale-[98%]` (primary buttons).
- **Accordion Height Reveal (`Context` subitems):** `motion.div` animating `height: 0 -> 'auto'` and `opacity: 0 -> 1` over `0.2s [0.22, 1, 0.36, 1]`.

### 8.2 Critical Motion Anti-Pattern (NEVER VIOLATE)
- **NEVER use Framer Motion `layoutId` inside `Sidebar.tsx` (or any collapsible/resizable container).** When a parent shifts via CSS `width`/`transform`, `layoutId` measures stale viewport rects and causes active pill backgrounds (`Work`/`Code` or `Context` active item) to visibly detach and slide across the screen.
- **Correct Pattern:** Use pure container-relative CSS transforms (`translate-x-[calc(100%+4px)]` for 2-item segmented switches; `style={{ transform: \`translateY(${activeIndex * 34}px)\` }}` for fixed-height vertical nav lists).

### 8.3 Strict Hover-Only Chrome Rule
Every secondary inline action on sidebar sections, sidebar items, list rows, and chat messages MUST obey:
```tsx
// Hidden at rest across ALL screen sizes; revealed on hover, keyboard focus, or active menu
className={`transition-opacity duration-150 ${
  isMenuOpen
    ? 'opacity-100'
    : 'opacity-0 group-hover/item:opacity-100 focus-within:opacity-100'
}`}
```
- **NEVER** write `opacity-100 lg:opacity-0 lg:group-hover:opacity-100` or `md:opacity-0` — desktop split panes (`700px–950px`) have mouse cursors and will leak permanent visual clutter!
- Applies to: Sidebar `Projects` & `Chats` section chevrons, `+` buttons, `Filter` button (visible only when `pinnedOnly` is actively enabled), Project row `⋮`, Chat row `Pin` + `⋮`, Skill row `MoreHorizontal`, and User message `Edit`/`Delete`/`Copy` action bar.

### 8.4 Popover & Dropdown Viewport Safety Rule
1. **Composer Popovers (`ChatComposer.tsx`):** Do NOT put `relative` on inner icon-button wrappers. Anchor popovers to the full composer card (`data-chat-input-bar="true"`, which has `relative`) using:
   - Right-side trigger (Model Selector): `absolute left-0 right-0 sm:left-auto sm:right-0 bottom-[calc(100%+8px)] z-50 w-full sm:w-[312px] max-h-[min(58dvh,360px)] overflow-y-auto soodoh-scrollbar`
   - Left-side trigger (`+` Tools): `absolute left-0 right-0 sm:right-auto bottom-[calc(100%+8px)] z-50 w-full sm:w-72 max-h-[min(56dvh,340px)] overflow-y-auto soodoh-scrollbar`
2. **Page Header & Toolbar Dropdowns:** When a trigger stacks to the left side on mobile (`flex-col sm:flex-row`), NEVER use bare `right-0` (it clips off the left edge of narrow phones). Always use:
   `left-0 sm:left-auto sm:right-0 max-w-[calc(100vw-2rem)]`
3. **Floating Sidebar Context Menus:** Use `fixed z-[60]` with clamped coordinates:
   `left: Math.min(rect.left - 12, Math.max(12, window.innerWidth - menuWidth - 12))` and `top: Math.min(rect.bottom + 6, window.innerHeight - estimatedHeight)`.
4. **Mutual Exclusion & Dismissal:** Opening one composer popover closes the other. Every popover/modal MUST close on outside `mousedown` AND `Escape` key.

---

## 9. Component Blueprints (Exact Copy-Paste Patterns)

### 9.1 Buttons

```tsx
// 1. Primary CTA (Monochrome high-contrast: black in light, off-white in dark)
<button
  type="button"
  className="inline-flex h-8.5 items-center justify-center gap-1.5 rounded-md bg-[var(--state-primary)] px-3 text-[13.5px] font-medium text-[var(--text-inverted)] transition-colors hover:bg-[var(--state-primary-hover)] active:scale-[98%] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-darker)] cursor-pointer"
>
  <Plus className="size-4 stroke-[2]" />
  <span>New item</span>
</button>

// 2. Secondary Soft Button (Import, Disconnect, Cancel)
<button
  type="button"
  className="inline-flex h-8.5 items-center justify-center gap-1.5 rounded-md bg-[var(--state-soft)] px-3 text-[13.5px] font-medium text-[var(--text-default)] transition-colors hover:bg-[var(--state-soft-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-darker)] cursor-pointer"
>
  <span>Secondary</span>
</button>

// 3. Ghost Icon Button (32x32)
<button
  type="button"
  aria-label="Action name"
  className="flex size-8 items-center justify-center rounded-md text-[var(--text-muted)] transition-colors hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] active:scale-[97%] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-darker)] cursor-pointer"
>
  <Search className="size-[15px] stroke-[1.75]" />
</button>

// 4. Danger CTA
<button
  type="button"
  className="inline-flex h-9 items-center justify-center rounded-md bg-[#dc2626] px-3 text-sm font-medium text-white transition-colors hover:bg-[#b91c1c] active:scale-[98%] cursor-pointer"
>
  Delete
</button>
```

### 9.2 Inputs, Search Bars & Toggle Switches

```tsx
// Soft Search Input (Page toolbars)
<div className="relative min-w-0 flex-1">
  <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--text-muted)]" />
  <input
    type="text"
    placeholder="Search..."
    aria-label="Search items"
    className="h-[38px] w-full rounded-md border border-[var(--border-default)]/70 bg-[var(--bg-input-soft)] pl-9 pr-8 text-[13.5px] text-[var(--text-default)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-darker)] focus:outline-none"
  />
</div>

// Standard Form Input (Modals & Settings)
<input
  type="text"
  className="h-9 w-full rounded-lg border border-[var(--border-darker)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-default)] placeholder:text-[var(--text-hint)] focus:outline-none focus:border-[#fa500f]"
/>

// Compact Emerald Toggle Switch (List rows like Skills)
<button
  type="button"
  role="switch"
  aria-checked={enabled}
  aria-label="Toggle item"
  className={`relative inline-flex h-[18px] w-[32px] shrink-0 items-center rounded-full p-[2px] transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fa500f]/40 ${
    enabled ? 'bg-[var(--switch-on)]' : 'bg-[var(--state-soft-hover)]'
  }`}
>
  <span
    className={`block size-[14px] rounded-full transition-transform duration-150 ${
      enabled
        ? 'translate-x-[14px] bg-[var(--switch-knob-on)]'
        : 'translate-x-0 bg-[var(--text-muted)] dark:bg-[#8e8e93]'
    }`}
  />
</button>

// Brand Orange Toggle Switch (SettingsDialog preferences)
// Track: h-5 w-9 rounded-full, checked ? 'bg-[#fa500f]' : 'bg-[var(--border-darker)]'
// Thumb: size-3.5 rounded-full bg-white shadow-xs, checked ? 'translate-x-[18px]' : 'translate-x-[3px]'
```

### 9.3 Horizontal Scrollable Filter Tabs (Mobile-Safe)

```tsx
<div
  role="tablist"
  aria-label="Filter views"
  className="mt-5 flex flex-nowrap items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden -mx-4 px-4 sm:mx-0 sm:px-0"
>
  {tabs.map((tab) => (
    <button
      key={tab.id}
      type="button"
      role="tab"
      aria-selected={active === tab.id}
      className={`inline-flex h-8 shrink-0 whitespace-nowrap items-center gap-1.5 rounded-md px-3 text-[13.5px] font-medium transition-colors cursor-pointer ${
        active === tab.id
          ? 'bg-[var(--state-soft)] text-[var(--text-default)]'
          : 'text-[var(--text-muted)] hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)]'
      }`}
    >
      <span>{tab.label}</span>
      <span className="text-[12.5px] text-[var(--text-muted)]">{tab.count}</span>
    </button>
  ))}
</div>
```

### 9.4 Surface Cards, Settings Cards & Modals

```tsx
// Standard Workspace Feature Card (Apps, Extensions, Scheduled)
<div className="flex flex-col justify-between rounded-xl border border-[var(--border-default)] bg-[var(--bg-default)] p-4 transition-colors hover:border-[var(--border-darker)]">
  ...
</div>

// Settings Form Card with Recessed Footer
<div className="overflow-hidden rounded-lg border-[0.5px] border-[var(--border-default)] bg-[var(--bg-card)] px-4 py-5 sm:px-5 sm:py-6 pb-0 sm:pb-0 shadow-xs">
  {/* Body */}
  <div className="-mx-4 sm:-mx-5 mt-6 border-t-[0.5px] border-[var(--border-default)] bg-[var(--bg-subtle)]/50 p-4">
    {/* Footer controls */}
  </div>
</div>

// Standard Centered Modal (Mobile-Scrollable)
<div
  className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
  onClick={onClose}
>
  <div
    role="dialog"
    aria-modal="true"
    aria-label="Dialog title"
    onClick={(e) => e.stopPropagation()}
    className="animate-soodoh-fade w-full max-w-lg max-h-[90dvh] overflow-y-auto soodoh-scrollbar rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] p-4 sm:p-6 shadow-2xl"
  >
    ...
  </div>
</div>
```

### 9.5 Responsive Data Presentation (Mobile Cards + Desktop Table)
Never squish a 4–5 column `table-fixed` layout onto a `390px` phone. Follow `LibrariesView.tsx`:
- Render a clean stacked card list inside `sm:hidden` showing icon, primary title, compact right-aligned count badge (`rounded bg-[var(--state-soft)] px-2 py-0.5 text-[11.5px]`), and a dot-separated metadata row (`text-xs text-[var(--text-muted)]`).
- Render the full table inside `hidden sm:block overflow-x-auto` with `min-w-[580px]`.

### 9.6 Popover Menu Items (Model Selector / Tools / Context Menus)

```tsx
<div
  role="menu"
  className="animate-soodoh-fade rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)] p-1.5 shadow-[0_12px_32px_-8px_rgba(15,23,42,0.18),0_2px_8px_rgba(15,23,42,0.06)] dark:shadow-[0_16px_36px_-8px_rgba(0,0,0,0.6)]"
>
  <div className="px-2.5 pt-1 pb-1.5 text-[11px] font-medium text-[var(--text-muted)]">
    Section label
  </div>
  <button
    type="button"
    role="menuitemradio"
    aria-checked={selected}
    className={`flex w-full items-start justify-between gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors cursor-pointer ${
      selected ? 'bg-[var(--state-soft)]' : 'hover:bg-[var(--state-ghost-hover)]'
    }`}
  >
    <div className="flex items-start gap-2.5 min-w-0 flex-1">
      <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md bg-[var(--bg-sidebar-subtle)]">
        <Icon className="size-3.5 stroke-[1.75] text-[var(--text-subtle)]" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="truncate text-[13.5px] font-medium text-[var(--text-default)]">Title</span>
          <span className="shrink-0 rounded bg-[var(--bg-sidebar-subtle)] px-1.5 py-0.5 text-[10.5px] font-medium text-[var(--text-muted)]">
            Badge
          </span>
        </div>
        <p className="mt-0.5 text-[12px] leading-snug text-[var(--text-muted)]">Description</p>
      </div>
    </div>
    {selected && <Check className="mt-1 size-3.5 shrink-0 text-[#fa500f]" />}
  </button>
</div>
```

---

## 10. Iconography & Brand Marks

- **Default Icon Sizing & Stroke:**
  - Sidebar primary nav icons: `size-[15px]` inside `size-4 shrink-0 me-3` wrapper (`stroke-[1.75]`).
  - Top bar action icons: `size-[16px]` (`stroke-[1.65]`) or `TemporaryChatIcon` (`size-[18px]`).
  - Menu items & dialog icons: `size-4` (`stroke-[1.6]`–`1.65`).
  - Compact action icons (chevron, check, close, filter): `size-3.5`.
- **Brand Mark (`SoodohMark` in `SoodohIcons.tsx`):**
  - Sidebar header badge: `size-6 rounded-[4px]` with `backgroundColor: '#FA500F'` containing `<SoodohMark className="w-[15px] h-[11px] text-white" />`.
  - Landing hero mark: `<SoodohMark className="w-[44px] h-[31px] sm:w-[49px] sm:h-[35px] text-[#fa500f]" />`.
- **Rule:** Never link to external icon CDNs or third-party favicon URLs that might fail offline. Keep custom brand glyphs inline in `SoodohIcons.tsx` or alongside their domain view.

---

## 11. Accessibility & Semantic HTML Rules

1. **Native Elements Only:** Use `<button type="button">` for actions, `<a href>` for external links, `<nav>`, `<main>`, `<aside>`, `<header>`, `<article>`, and `<form>` for submissions. Never create clickable `<div>` elements.
2. **Explicit Accessible Names:** Every icon-only button must carry a specific `aria-label` (e.g. `aria-label="More options for project test"`, `aria-label="Pin Best AI Assistant Deals"`).
3. **ARIA Disclosure & Selection:**
   - Menus: `aria-haspopup="menu"`, `aria-expanded={open}`, menu container `role="menu"`, items `role="menuitem"` / `role="menuitemradio"` / `role="menuitemcheckbox"`.
   - Tabs: `role="tablist"`, `role="tab"`, `aria-selected={isActive}`.
   - Switches: `role="switch"`, `aria-checked={enabled}`.
   - Dialogs: `role="dialog"`, `aria-modal="true"`, `aria-label` or `aria-labelledby`.
   - Active nav link: `aria-current={isActive ? 'page' : undefined}`.
4. **Focus Visibility:** Every interactive control uses `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-darker)]` (or `#fa500f/40` on accent controls).
5. **Keyboard Support:** Global `⌘K`/`Ctrl+K` opens `SearchModal`; `Escape` dismisses all modals, popovers, inline renames, and the mobile drawer; Arrow keys navigate slash commands and adjust the sidebar resize separator.

---

## 12. Ideas & Recipes for Inventing New Components in This Style

When asked to invent a new feature or UI element for **soodoh**, compose it from these native patterns so it feels 100% indigenous:

1. **Right-Side Inspector / Artifact Canvas Drawer** (e.g. Live Code Preview, Document Editor, Citations Panel):
   - Dock on desktop (`lg:w-[440px] border-l-[0.5px] border-[var(--border-default)] bg-[var(--bg-sidebar)]`) with `h-[52px]` header matching `MainCanvas`; slide over as full-width sheet (`fixed inset-0 z-50 bg-[var(--bg-subtle)]`) on `< lg`.
   - Use the `Work`/`Code` sliding segmented-control pattern (`--bg-sidebar-subtle` track + `--bg-sidebar-tabs` `.soodoh-segmented-active` GPU thumb) to toggle `Preview` / `Code` / `Diff`.
2. **Inline Chat Artifacts & Tool Call Accordions** (e.g. Thinking Trace, Web Search Sources, Terminal Output):
   - Compact collapsible disclosure bar: `rounded-xl border border-[var(--border-default)] bg-[var(--bg-default)]` with a `h-10 px-3.5` header (`text-[13px] font-medium text-[var(--text-subtle)]`), spinning/subtle icon, and `motion.div` `height: 0 -> 'auto'` body.
   - Code/terminal output inside `rounded-lg bg-[var(--bg-sidebar-subtle)] font-mono text-[12.5px] p-3 overflow-x-auto soodoh-scrollbar` with hover-only `Copy` button (`opacity-0 group-hover:opacity-100`).
3. **Command Palette / Quick Action Bar (`⌘K` Extension):**
   - Extend `SearchModal` with grouped sections (`Recent chats`, `Projects`, `Context pages`, `Quick actions`) using `text-[11px] font-medium text-[var(--text-muted)]` headers, `rounded-lg px-3 py-2` rows, and right-aligned mono shortcut hints (`text-[11px] font-mono text-[var(--text-hint)]`).
4. **Notification / Status Toasts:**
   - Bottom-right floating card matching `signedOutNotice` in `App.tsx`:
     `animate-soodoh-fade fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)] px-4 py-3 text-sm text-[var(--text-default)] shadow-lg` with `#fa500f` text action link.
5. **KPI / Usage Metrics Cards (Workspace Analytics or Limits Dashboard):**
   - `rounded-xl border border-[var(--border-default)] bg-[var(--bg-default)] p-4` with `text-xs font-medium text-[var(--text-muted)]` label, `text-2xl font-medium tracking-[-0.02em] font-mono tabular-nums text-[var(--text-default)]` figure, and thin `h-1.5 rounded-full bg-[var(--bg-sidebar-subtle)]` bar filled with `bg-[#fa500f]` (matching the AccountMenu `Limits` flyout).
6. **Multi-Step Onboarding / Guided Wizard Modal:**
   - Reuse the `KnowledgeView` carousel aesthetics: soft `--bg-knowledge-blue` top visual preview header (`border-b border-[var(--border-knowledge-blue)]`), clean `--bg-card` body below, horizontal dot indicator (`w-5` active / `w-1.5` inactive), and `--state-primary` primary button + ghost `Back` button.
7. **Empty States:**
   - Centered `max-w-[440px]`, minimal monochrome line icon tile (`size-12 rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)] text-[var(--text-muted)]`), `text-xl font-medium` title, `text-sm text-[var(--text-subtle)]` 1–2 line subtitle, and a single clear CTA. Never use generic illustrations or loud colored gradients.

---

## 13. Pre-Ship Checklist for Coding Agents

Before finishing any UI edit or new component in **soodoh**, verify every item:
- [ ] **Tokens only:** Zero hardcoded `bg-white`, `bg-black`, `text-gray-*` or theme-breaking colors — verified in both **Light** and **Dark** themes.
- [ ] **Hover-only chrome:** All row/section secondary actions (`Pin`, `⋮`, `+`, `Filter`, collapse chevrons, message actions) use `opacity-0 group-hover:opacity-100 focus-within:opacity-100` (never `lg:opacity-0`).
- [ ] **No `layoutId` in sidebar:** Sliding tabs/indicators use container-relative CSS `transform` only.
- [ ] **Zero clipping & zero overflow:** Every page and open dropdown/popover passes `document.documentElement.scrollWidth <= window.innerWidth` and stays within viewport bounds on `390x844` (Phone), `820x1180` (Tablet), and `1440x900` (Desktop).
- [ ] **Dynamic viewport height:** Full-height containers use `h-dvh` / `max-h-[90dvh]`, never `h-screen`.
- [ ] **Keyboard & ARIA:** Native `<button>`/`<form>` controls, unique `aria-label`s, `Escape` dismissal, outside-click close, and `focus-visible` rings.
- [ ] **Brand integrity:** Sidebar header stays static `soodoh` text with orange `SoodohMark`; `Upgrade to Pro` remains absent everywhere.
