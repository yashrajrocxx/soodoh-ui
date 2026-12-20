# soodoh — Design System & UI Engineering Guide (`design.md`)

> **Purpose:** Complete, authoritative design-system specification for coding agents editing existing screens or inventing new components, views, popovers, dialogs, voice surfaces, and micro-interactions in **soodoh** (single Chat workspace). Follow every token, spacing/alignment rule, icon mapping, motion curve, and blueprint below so every new element looks and feels native across **Light** and **Dark** themes on **Phone**, **Tablet**, and **Desktop**.

---

## 1. Design Philosophy & Aesthetic Identity

soodoh uses a **warm editorial minimalist + crisp pixel-craft** aesthetic: quiet paper/obsidian surfaces, hairline structural borders, restrained typography, **100% `pixelarticons` iconography**, a **3D boxy voxel voice companion**, and a single high-signal accent (**vermilion orange `#fa500f`**) reserved for brand identity, composer primary actions (`Send`, `Voice Mode`, active dictating `Mic`), caret, selections, and primary indicators.

### Core Visual Principles
1. **Clean Hairline Surfaces & Intentional Elevation:** Layout shells, top bars, and content cards use tonal surface shifts (`--bg-sidebar` vs `--bg-subtle` vs `--bg-card`) and crisp `0.5px`/`1px` hairline borders (`--border-default` / `--border-darker`). With the bottom navbar removed, the **Chat Composer** carries a soft, layered non-clipping drop shadow (`.soodoh-composer-shadow*`), and floating overlays (dropdown menus, nested submenus, modal dialogs, toast notices) carry subtle ambient elevation.
2. **Cohesive Pixel-Art Iconography (`pixelarticons`):** Never mix rounded stroke icon libraries (`lucide-react` is completely removed from `src/`). Every UI icon comes through `src/components/PixelIcons.tsx` (`pixelarticons/react` v2.4.2) so icons harmonize seamlessly with the `7×5` pixel `SoodohMark` and `12×10` boxy voxel voice companion.
3. **Dual-Theme First (Light & Dark Parity):** Never hardcode light-only or dark-only backgrounds/text (e.g. `bg-white`, `text-black`, `bg-neutral-900`). Always use semantic CSS custom properties (`var(--bg-*)`, `var(--text-*)`, `var(--border-*)`, `var(--state-*)`).
4. **Hover-Revealed Chrome (Zero Resting Clutter):** Secondary row actions (`Pin`, `⋮` 3-dot menus, `+` quick-add buttons, filter triggers, section collapse chevrons, message edit/copy/delete bars) MUST remain invisible at rest (`opacity-0`) and reveal only on mouse hover (`group-hover:opacity-100`), keyboard focus (`focus-within:opacity-100`), or while their associated menu is open.
5. **No Unrequested Status Chrome or Marketing Banners:**
   - Never re-introduce `Upgrade to Pro` banners/buttons. Keep the sidebar brand header static (`soodoh` text + orange `SoodohMark`).
   - Never pop a `"• Listening… ×"` pill banner or `animate-ping` halo inside the composer during inline dictation.
   - Never add voice-only top bar chrome (`soodoh` title, `Demo` button, `Configure` button), visible `"Listening"`/`"Speaking"`/`"Thinking"` labels, or corner bracket arrows in Full Voice Mode.
6. **Responsive & Viewport Discipline:** Every page, dropdown, popover, table, and modal must fit within `375px–390px` phones, `768px–1024px` tablets, and `1280px–1440px+` desktops with **zero horizontal overflow** (`scrollWidth <= innerWidth`), **zero clipped shadows**, and **zero viewport-edge clipping**.

---

## 2. Tech Stack & Styling Architecture

- **Framework:** React + TypeScript + Vite
- **CSS:** Tailwind CSS v4 (`@import "tailwindcss";`) in `src/index.css`
- **Dark Mode Strategy:** Class-based via `@custom-variant dark (&:where(.dark, .dark *));` synced on `<html>` (`class="dark"` or `class="light"` + `style="color-scheme: dark | light"`).
- **Icons:** **`pixelarticons` v2.4.2** (`pixelarticons/react`), centralized in **`src/components/PixelIcons.tsx`** (plus matching pixel-grid `Ghost` glyph). Brand marks and composite icons live in **`src/components/SoodohIcons.tsx`** (`SoodohMark`, `GoogleCalendarIcon`, plus delegates `AppsGridIcon`, `ContextNodesIcon`, `TemporaryChatIcon`, `SendArrowIcon`). **Zero `lucide-react` imports allowed.**
- **Reusable UI Primitives:**
  - **`src/components/TactileButton.tsx`**: Flat `8px` Soodoh flat button (`primary`, `ghost`, `light`, `soft`, `danger`, `dangerSoft`, `accent`).
  - **`src/components/DropdownMenu.tsx`**: Unified menu primitives (`DropdownMenu`, `DropdownMenuItem`, `DropdownMenuLink`, `DropdownMenuDivider`, `DropdownMenuLabel`, `DropdownMenuSubHeader`) reused across `AccountMenu`, `ChatComposer`, `Sidebar`, `MainCanvas`, `ConnectorsView`, and `SkillsView`.
- **Performance & Instant Dialogs:** `SettingsDialog` and `SearchModal` are statically imported for **0ms instant opening** (no lazy chunk flash on click). Heavy stage-only views (`FullVoiceMode`, `ProjectView`, `SecondaryViews`) stay lazily loaded via `React.lazy` + `Suspense`; `Sidebar` and `AccountMenu` are memoized with `React.memo` and `useCallback` handlers.
- **Animation & Synchronized Theme Switching:**
  - Global wrapper: `<MotionConfig reducedMotion="user">` at the root of `src/App.tsx`.
  - Centralized tokens: **`src/data/motionTokens.ts`** (`APPLE_SPRING`, `APPLE_SNAPPY_SPRING`, `APPLE_SHEET_EASE`, `APPLE_OUT_EASE`, `POPOVER_TRANSITION`, `MODAL_TRANSITION`).
  - **Theme Transition Sync:** Toggling Light / Dark / System briefly attaches `html.theme-transitioning` (`220ms`), unifying `background-color, border-color, color, fill, stroke, box-shadow` transitions across the entire DOM (`200ms cubic-bezier(0.32, 0.72, 0, 1)`, `transition-delay: 0ms`) so no element lags behind; automatically skipped under `prefers-reduced-motion: reduce`.
  - CSS transitions & press helper: `.apple-press`, `.animate-soodoh-fade`, `.animate-voice-word` in `src/index.css`.
- **Voice Companion Engine:** Pure sprite/expression logic in `src/data/boxyVoiceSprite.ts`, acoustic VAD/spring/demo engine in `src/data/voiceEngine.ts`, seam-free offscreen pixel `<canvas>` renderer in `src/components/VoiceBlobCanvas.tsx`, full-height UI in `src/components/FullVoiceMode.tsx`.
- **Rule:** Use Tailwind utility classes and CSS custom properties only. Do not create separate per-component CSS files. Inline `style` is reserved strictly for dynamic runtime values (sidebar width, measured composer height, fixed context-menu coordinates, GPU `scaleY` bars, `transformOrigin`, CSS mask gradient).

---

## 3. Complete Design Token Reference (`src/index.css`)

### 3.1 Surface & Background Tokens

| Token | Light Mode | Dark Mode | Role & Usage |
| :--- | :--- | :--- | :--- |
| `--bg-sidebar` | `#f8f8f4` | `#131314` | Desktop sidebar, mobile top bar (`MobileTopBar`), and mobile offcanvas drawer |
| `--bg-sidebar-subtle` | `#f3f2ed` | `#0c0c0d` | Recessed progress tracks and subtle icon tiles |
| `--bg-sidebar-tabs` | `#fbfbf8` | `#1f1f21` | Subtle elevated segmented/tab thumb surfaces |
| `--bg-subtle` | `#fbfbf8` | `#181819` | Primary app canvas background (`<body />`, `<main />`, rounded mobile sheet, `FullVoiceMode`, Settings content pane) |
| `--bg-default` | `#ffffff` | `#161617` | Elevated content cards on canvas (Apps, Extensions, Scheduled, Knowledge get-started cards, mobile hub cards, empty-state boxes) |
| `--bg-card` | `#ffffff` | `#222224` | Composer card, voice pill dock (`bg-[var(--bg-card)]/95`), all dropdowns/popovers/menus, dialogs/modals, Settings section cards |
| `--bg-settings-nav` | `#f4f4f0` | `#131314` | Settings dialog left rail (desktop) / top header strip (mobile) and mono User ID pill |
| `--bg-input` | `#ffffff` | `#1b1b1d` | Standard bordered text inputs, textareas, and `<select>` controls |
| `--bg-input-soft` | `#ecece7` | `#202023` | Soft-filled search inputs & filter/sort triggers |
| `--bg-user-bubble` | `#f1f1ec` | `#242426` | User message bubble (`rounded-3xl`) in normal chat & voice transcripts |

### 3.2 Border & Hairline Divider Tokens

| Token | Light Mode | Dark Mode | Role & Usage |
| :--- | :--- | :--- | :--- |
| `--border-default` | `#e5e5e1` | `#272729` | Primary hairline borders (`0.5px` or `1px`) on resting composer, mobile sheet edge, sidebar edge, cards, menus, separators, table rows |
| `--border-darker` | `#d4d4cf` | `#3a3a3e` | Focused composer border, form input borders, focus rings (`focus-visible:ring-[var(--border-darker)]`), card hover borders, context menu frames |
| `--basic-gray-alpha-4` | `rgba(24, 24, 23, 0.055)` | `rgba(255, 255, 255, 0.07)` | Ultra-subtle vertical tree guide rail in sidebar Context accordion |
| `--basic-gray-alpha-8` | `rgba(24, 24, 23, 0.09)` | `rgba(255, 255, 255, 0.12)` | Subtle alpha borders on translucent chips/overlays |

### 3.3 Interactive State Tokens

| Token | Light Mode | Dark Mode | Role & Usage |
| :--- | :--- | :--- | :--- |
| `--state-ghost-hover` | `rgba(24, 24, 23, 0.05)` | `rgba(255, 255, 255, 0.065)` | Hover fill for ghost buttons, nav links, list rows, menu items, suggestion rows |
| `--state-ghost-press` | `rgba(24, 24, 23, 0.085)` | `rgba(255, 255, 255, 0.11)` | Pressed/active fill for ghost icon buttons |
| `--state-soft` | `#ebebe8` | `#222224` | Active nav row fill, active tab pill, secondary buttons |
| `--state-soft-hover` | `#e1e1dc` | `#2d2d30` | Hover state for `--state-soft` surfaces and off-state switch tracks |
| `--state-primary` | `#141413` | `#f4f4f5` | High-contrast monochrome primary CTA (`Send`, `Full Voice`, `New skill`, `New connector`, `New library`, `Update profile`) |
| `--state-primary-hover` | `#2a2a28` | `#e2e2e5` | Hover state for `--state-primary` buttons |
| `--state-disabled` | `#e6e6e3` | `#323235` | Disabled controls |

### 3.4 Typography Color Tokens

| Token | Light Mode | Dark Mode | Role & Usage |
| :--- | :--- | :--- | :--- |
| `--text-default` | `#1a1a19` | `#f3f3f4` | Primary headings, body copy, active labels, icon foregrounds |
| `--text-inverted` | `#ffffff` | `#141413` | Text/icons inside `--state-primary` buttons |
| `--text-subtle` | `#5c5c58` | `#d1d1d4` | Secondary descriptions, suggestion rows, section group titles, inactive tab labels, form labels |
| `--text-muted` | `#7c7c76` | `#8e8e93` | Helper subtitles, metadata, timestamps, sidebar section headers, placeholders, muted icons |
| `--text-hint` | `#9e9e97` | `#737378` | Disabled icons, keyboard shortcut hints (`Enter`), muted timestamps |

### 3.5 Brand, Semantic & Accent Tokens

| Token / Value | Light Mode | Dark Mode | Role & Usage |
| :--- | :--- | :--- | :--- |
| `--brand-500` (`#fa500f`) | `#fa500f` | `#fa500f` | Primary brand accent: `SoodohMark`, active inline dictation mic button (`bg-[#fa500f] text-white`), dictating composer border (`border-[#fa500f]/45`), `"Listening…"` empty placeholder (`placeholder:text-[#fa500f]/75`), textarea caret, Context rail indicator, selected checkmarks, active pin/temp-chat icon, Settings switch ON |
| Brand hover | `#e3470c` | `#e3470c` | Hover on orange accent buttons |
| `--secondary-200` | `#ebeadf` | `#4a4a4e` | Warm stone avatar background in Sidebar & AccountMenu |
| Avatar warm stone (Settings) | `#E8E1D7` (`#1a1a19` text) | `#E8E1D7` (`#1a1a19` text) | High-contrast warm sand avatar tile in SettingsDialog |
| `--switch-on` / `--switch-knob-on` | `#1ea85f` / `#ffffff` | `#22b567` / `#141416` | Toggle switches on Skills rows |
| Voice Cut / Destructive | `#dc2626` (hover `#b91c1c`) | `#ef4444` (hover `#dc2626`) | Full Voice Mode **red Cut `X`** button, Danger zone buttons, Delete menu hover, form validation errors |
| Warning / Needs Attention | `#f59e0b` (tint `/15`) | `#f59e0b` (tint `/15`) | Connector reconnect badge & warning dot |
| Success confirmation | `#22c55e` / `emerald-600` | `#22c55e` / `emerald-400` | Copied checkmarks, saved notices |

### 3.6 Boxy Voxel Voice Companion Palettes (`src/data/boxyVoiceSprite.ts`)

| State | Theme | `bevel` | `face` | `highlight` | `innerSide` | `side` | `eye` |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Active** (`#fa500f` accent) | Light | `#ff8147` | `#ffd5bc` | `#fff0e6` | `#ff6c2e` | `#fa500f` | `#461400` |
| **Active** (`#fa500f` accent) | Dark | `#ff8a55` | `#ffd6be` | `#fff1e8` | `#ff7034` | `#fa500f` | `#461400` |
| **Muted** (warm stone) | Light | `#918d84` | `#d6d3cb` | `#eae8e2` | `#a39f96` | `#68645d` | `#3b3934` |
| **Muted** (warm stone) | Dark | `#8f8b84` | `#cac7c0` | `#dedbd4` | `#a09c94` | `#636059` | `#35332f` |

### 3.7 Knowledge & Special Context Tokens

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

## 4. Elevation, Shadows & Custom Utility Classes (`src/index.css`)

### 4.1 Composer Elevation & State Shadows
- **Single Chat workspace with zero bottom navbar:** the composer uses soft, layered non-clipping drop shadows paired with `pb-[max(14px,env(safe-area-inset-bottom))]` safe-area clearance:
  - **Light Mode:** `.soodoh-composer-shadow` (`0 1px 2px rgba(20,20,19,0.04), 0 4px 12px -4px rgba(20,20,19,0.08)`), `.soodoh-composer-shadow-focus` (`0 1px 3px rgba(20,20,19,0.055), 0 6px 16px -4px rgba(20,20,19,0.12)`), `.soodoh-composer-shadow-listening` (subtle `#fa500f` glow tint).
  - **Dark Mode:** deeper black-alpha contact + ambient layers so the card separates softly from `#181819`.
- **Border + Shadow Transition:** `transition-[border-color,box-shadow] duration-200 ease-[cubic-bezier(0.32,0.72,0,1)]`:
  - Idle: `border-[var(--border-default)]` + `.soodoh-composer-shadow`
  - Focused: `border-[var(--border-darker)]` + `.soodoh-composer-shadow-focus`
  - Dictating: `border-[#fa500f]/45` + `.soodoh-composer-shadow-listening`

### 4.2 Floating Overlay Shadows (Popovers, Menus, Dialogs Only)
- **Dropdown Menus & Popovers (`.soodoh-menu` — Model Selector, `+` Tools, Slash Menu, `AccountMenu`, Context Menus, `New connector`, `Import`):**
  - Surface: `--bg-menu` (`#ffffff` light / `#232327` dark), `border: 1px solid var(--border-default)`, `border-radius: 12px`, `padding: 10px 8px`.
  - Light shadow: `0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)`.
  - Dark shadow: `0 8px 24px -4px rgba(0, 0, 0, 0.45), 0 4px 6px -1px rgba(0, 0, 0, 0.28), 0 2px 4px -2px rgba(0, 0, 0, 0.24)`.
- **Voice Pill Dock:**
  `shadow-[0_4px_14px_-6px_rgba(15,23,42,0.12)] dark:shadow-[0_6px_18px_-6px_rgba(0,0,0,0.45)]`
- **Settings Dialog:**
  `shadow-[0_24px_64px_-16px_rgba(15,23,42,0.22)] dark:shadow-[0_24px_64px_-16px_rgba(0,0,0,0.65)]`
- **Standard Menus & Modals:** `shadow-xl` (small dropdowns) / `shadow-2xl` (modals & floating context menus).
- **Modal Backdrops:** `bg-black/45 backdrop-blur-[2px]` (SearchModal), `bg-black/25 dark:bg-black/55 backdrop-blur-[2px]` (SettingsDialog), `bg-black/55 backdrop-blur-[1px]` (mobile sidebar scrim).

### 4.3 Utility Classes (`src/index.css`)
| Class | Purpose & Exact Behavior |
| :--- | :--- |
| `.soodoh-segmented-active` | Subtle micro-elevation (`0 1px 2px` + `0.5px` inset ring) on active segmented controls. |
| `.soodoh-send-disabled` | Subtle recessed bevel (`inset 0 1px 0` + `0.5px` ring) on disabled send controls. |
| `.soodoh-scrollbar` | Thin `6px` transparent-track scrollbar with subtle rounded thumb (`rgba(24,24,23,0.12)` light / `rgba(255,255,255,0.14)` dark). Apply to every scrollable region. |
| `.apple-press` | Tactile press feedback (`scale(0.955)`) with `140ms–200ms cubic-bezier(0.32, 0.72, 0, 1)` compositor transitions; automatically disabled under `prefers-reduced-motion: reduce`. |
| `.animate-soodoh-fade` | `210ms cubic-bezier(0.32, 0.72, 0, 1)` subtle upward fade + scale (`translate3d(0, 5px, 0) scale(0.985) -> rest`). |
| `.animate-voice-word` | `220ms cubic-bezier(0.22, 1, 0.36, 1)` per-word reveal during spoken voice replies. |

---

## 5. Typography System

### Font Families (`index.html` & `src/index.css`)
- **UI Sans (`--font-inter`):** `'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif` (weights: `400, 500, 600, 700`).
- **Monospace (`--font-mono`):** `'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace` (weights: `400, 500`). Use for User IDs, slash commands (`/summarize`), code blocks, and numeric counters (`font-mono tabular-nums`).

### Type Scale & Hierarchy
| Role | Classes | Notes |
| :--- | :--- | :--- |
| **Mobile Landing Greeting** | `text-[28px] leading-[34px] tracking-[-0.02em] font-medium` | Centered beneath orange `SoodohMark` (`w-[46px] h-[33px]`). |
| **Desktop Landing Greeting** | `text-[26px] leading-[32px] sm:text-[30px] sm:leading-[36px] tracking-[-0.02em] font-normal text-balance` | Deliberately `font-normal` (400), never heavy bold. |
| **Workspace / Hub Page H1** | `text-[22px] leading-7` (mobile hubs) or `text-[24px] leading-8 font-medium tracking-[-0.015em]` | Pair with `mt-1 text-[13px]`–`[13.5px] text-[var(--text-muted)]` subtitle. |
| **Project Title H1** | `text-[26px] sm:text-[30px] leading-tight font-medium tracking-[-0.015em]` | Below folder icon. |
| **Dialog / Modal Title** | `text-base font-semibold` (`text-base sm:text-lg` in Settings) | — |
| **Voice Transcript (Assistant)** | `text-[16px] sm:text-[17.5px] leading-[1.6] tracking-[-0.012em] font-normal` | Spoken words `opacity-100`, upcoming words `opacity-40`. |
| **Voice Transcript (User Bubble)** | `text-[15px] leading-[1.48] font-normal` | Inside `rounded-3xl` bubble (`--bg-user-bubble`). |
| **Chat Message Body** | `text-[15px] leading-[1.45]` (user bubble) / `text-[15px] leading-[1.6]` (assistant prose) | Assistant headings `text-[15.5px] font-semibold`. |
| **Composer Input** | `text-[15px] leading-[22px]` | Exact `22px` line-height drives mirror-measured height (`22px`–`154px`, 1–7 lines). Caret: `caret-[#fa500f]`. |
| **Sidebar Nav / List Row** | `text-[13.5px] leading-5 font-normal` | Keep concise single-line labels with `truncate`. |
| **Model Selector Pill** | `text-[12.5px] sm:text-[13px] font-medium whitespace-nowrap` | Truncate gracefully on compact widths. |
| **Micro Label / Badge** | `text-[10.5px]` or `text-[11px] font-medium text-[var(--text-muted)]` | Popover headers, speed badges, shortcut hints. |

---

## 6. Iconography & Brand Marks (`pixelarticons` System)

### 6.1 Mandatory Source Rule
- **Every UI icon MUST be imported from `src/components/PixelIcons.tsx`** (or `../PixelIcons` from `src/components/context/*`).
- **`src/components/PixelIcons.tsx`** re-exports `pixelarticons/react` v2.4.2 (`fill="currentColor"`, crisp `24×24` pixel paths) under unified semantic names, plus a matching `24×24` pixel-grid `Ghost` glyph (`shapeRendering="crispEdges"`, matching `2px` pixel stroke rhythm since `pixelarticons` v2.4 omits `Ghost`).
- **Never import `lucide-react` anywhere in `src/`.** Because `pixelarticons` are filled pixel paths (`fill="currentColor"`), do not rely on `stroke-*` width utilities to change icon weight.

### 6.2 Canonical Key Icon Mapping
| UI Role | Export (`PixelIcons.tsx`) | Underlying `pixelarticons/react` |
| :--- | :--- | :--- |
| Composer Send | `SendArrowIcon` (`SoodohIcons.tsx`) | `ArrowUp` |
| Open Full Voice Mode | `AudioLines` | `AudioWaveform` |
| Dictate / Voice Mic / Muted | `Mic` / `MicOff` | `Mic` / `MicOff` |
| Voice Speaker / Muted | `Volume2` / `VolumeX` | `Volume2` / `VolumeX` |
| Voice Cut / Close / Remove | `X` | `Close` |
| Add / Attach / New | `Plus` | `Plus` |
| Mobile Menu | `MobileMenuGlyph` (`MobileShell.tsx`) | `Menu` |
| Search | `Search` | `Search` |
| Temporary Chat | `TemporaryChatIcon` (`SoodohIcons.tsx`) | `Ghost` (24×24 pixel-grid) |
| Sidebar — Chats | `MessagesSquare` | `MessageText` |
| Sidebar — Projects | `Folder` | `Folder` |
| Sidebar — Context | `ContextNodesIcon` (`SoodohIcons.tsx`) | `Spinner` |
| Sidebar — Apps & More | `AppsGridIcon` (`SoodohIcons.tsx`) | `Grid2x22` |
| Sidebar Collapse / Expand | `PanelLeft` | `Layout` |
| Pin / Share / Copy / Delete | `Pin` / `Share2` / `Copy` / `Trash2` | `MapPin` / `Share` / `Copy` / `Trash` |
| Settings / Sliders / Shield | `Settings` / `SlidersHorizontal` / `Shield` | `SettingsCog` / `SlidersHorizontal` / `Shield` |
| Models | `Zap` / `Sparkles` / `Brain` / `Globe` | `Zap` / `Sparkles` / `Cpu` / `Globe` |
| Inline Attachments | `Paperclip` / `Upload` / `FileText` | `Attachment` / `Upload` / `FileText` |

### 6.3 Optical Pixel Icon Sizing Standards
Pixel-art icons on a `24×24` grid stay razor-sharp at even/optical sizes—avoid cramped `15px` icons on primary buttons:
- **Mobile Drawer / Navigation icons:** `size-[16px]`–`size-[18px]` inside `shrink-0` slots.
- **Mobile Top Bar buttons:** `size-[18px]`–`size-[20px]` inside `size-10` circle / `h-10 w-11` split capsule.
- **Composer Toolbar buttons (`+`, `Mic`, `Send`, `AudioLines`):**
  - Mobile (`< md`): `size-[18px]`–`size-[19px]` inside `size-9` `rounded-[8px]` buttons.
  - Desktop (`>= md`): `size-[17px]`–`size-[18px]` inside `size-8` `rounded-[8px]` buttons.
- **Full Voice Mode Pill Dock (`Volume`, `Mic`, Red `X`):** `size-[18px]` inside `size-9` `rounded-[8px]` buttons.
- **Sidebar nav icons:** `size-[15px]`–`size-[16px]` inside `size-4 shrink-0`.
- **Small inline controls (chevrons, checkmarks, model icons, chip `X`):** `size-3`–`size-3.5`.

### 6.4 Brand Marks (`src/components/SoodohIcons.tsx`)
- **`SoodohMark`** (`7×5` pixel grid, `shapeRendering="crispEdges"`):
  - Sidebar header badge: `size-7 rounded-[6px] bg-[#fa500f]` (mobile drawer) or `size-6 rounded-[4px] bg-[#fa500f]` (desktop) with white `SoodohMark`.
  - Mobile landing hero: `w-[46px] h-[33px] text-[#fa500f]`.
  - Desktop landing hero: `w-[44px] h-[31px] sm:w-[49px] sm:h-[35px] text-[#fa500f]`.
- **`GoogleCalendarIcon`**: Inline SVG (zero external CDN dependency).

---

## 7. Layout Architecture, Spacing, Alignment & Z-Index Stack

### 7.1 App Shell (`src/App.tsx` + `src/components/MainCanvas.tsx`)
- Root container wrapped in `<MotionConfig reducedMotion="user">` with `flex h-dvh w-dvw overflow-hidden bg-[var(--bg-subtle)] text-[var(--text-default)]`. Always use `h-dvh` — **never `h-screen`**.
- **Desktop/Tablet Sidebar (`>= md` / `768px`):**
  - Default `240px` (`SIDEBAR_DEFAULT_WIDTH`), resizable `208px`–`360px`, collapsible via `width` + `translate-x`.
  - Right hairline divider: `after:w-[0.5px] after:bg-[var(--border-default)]`.
- **Mobile Persistent Shell (`< md` / `< 768px`):**
  - **`MobileTopBar` (`h-[58px]`, `bg-[var(--bg-sidebar)]`, `px-3.5 pt-1`):** Circular `size-10` Menu button on left + dynamic Back pill ONLY on deep non-chat subviews (`project`, `apps`, `skills`, etc. — **never** on chat landing or beside an active chat title); active chat renders the clean `activeThread.title` only. Right side holds the split tactile capsule (`h-10 w-11` halves, `gap-[2px]`, inner corner `rounded-[6px]`, outer `rounded-full`) for `Search` + `Ghost` at rest, or `Pin` + `Share` in active chat. **Stays identical and mounted in both Normal Mode and Full Voice Mode.**
  - **Rounded Inner Sheet:** `flex-1 min-h-0 flex-col overflow-hidden bg-[var(--bg-subtle)] rounded-t-[28px] md:rounded-none border-t border-x md:border-0 border-[var(--border-default)]/80`.
  - **No Bottom Navbar & No Segmented Switcher:** Single Chat-only workspace with zero `Work | Code` / `Chat | Code` pills and zero bottom navbar for maximum vertical space and clean non-clipped composer drop shadow.
  - **Mobile Drawer (`< md`):** `motion.aside` (`w-[84vw] max-w-[320px]`) sliding `-100% -> 0` over `280ms cubic-bezier(0.32, 0.72, 0, 1)`. Houses `Search` + `Close`, `Recents`, full **`More`** section (`Projects`, expandable `Context` accordion with all 6 sub-items, `Apps`, `Scheduled`, `Extensions`, `Settings`, `Appearance`), and pinned profile button (opens the drill-down `AccountMenu`) + `New Chat` footer.
- **Desktop Persistent Top Bar (`>= md`):**
  - `data-chat-navigation-bar="true"`, `h-[52px]` inner row inside `h-16` fade shell, `pointer-events-none` wrapper with `pointer-events-auto` clusters (showing a compact animated Back control only on non-chat views when `canGoBack` is true — never beside chat titles or landing). **Stays identical and mounted in both Normal Mode and Full Voice Mode.**

### 7.2 Full Voice Mode Alignment Contract (`FullVoiceMode.tsx` + `VoiceBlobCanvas.tsx`)
Maximize transcript reading height while locking the avatar and controls to one crisp bottom baseline:
- Outer section: `px-4 sm:px-6 pt-2 md:pt-[52px] pb-3.5 sm:pb-5`.
- Transcript stream: `mx-auto w-full max-w-[740px] flex-1 min-h-0 overflow-y-auto px-1 sm:px-3 py-4 sm:py-6` with top/bottom gradient fade mask (`0% -> 6%`, `92% -> 100%`) and hidden scrollbar.
- **Bottom Stage Row (`items-end justify-between`):**
  - Container: `mx-auto flex w-full max-w-[740px] shrink-0 items-end justify-between gap-3 px-0 sm:px-3 pt-1 pb-1`.
  - **Left — Boxy Voxel Companion (`VoiceBlobCanvas`):**
    - Logical buffer `176×148`, `PIXEL_UNIT = 9` (`12×10` grid -> `108×90` crisp pixels), `imageSmoothingEnabled = false`.
    - Rendered size: `w-[126px] h-[106px] sm:w-[144px] sm:h-[121px]`.
    - Horizontal alignment: `-ml-4 sm:-ml-5` cancels the transparent side buffer padding so the **orange left pixel edge aligns straight with the assistant transcript text**.
  - **Right — Compact Minimal Tactile Dock:**
    - `mb-[2px] flex shrink-0 items-center justify-center gap-1.5 rounded-[14px] border border-[var(--border-default)]/80 bg-[var(--bg-card)]/95 p-1.5 backdrop-blur-md`
    - 3 rounded-square keycap buttons (`TactileButton size="icon"`, `size-9 rounded-[10px]`): **Speaker** (`light`/`soft`), **Mic** (`soft`/`dangerSoft`), **Red Cut** (`danger` `X`).
    - **Baseline Lock:** `items-end` + `mb-[2px]` locks the avatar ground shadow and dock within **`<= 2px`** of the exact same horizontal floor baseline across mobile and desktop (never `items-center`).

### 7.3 Page Width & Padding Standards
| Surface Type | Max Width | Responsive Padding |
| :--- | :--- | :--- |
| **Chat Landing (Mobile `< md`)** | Full width | Hero centered (`px-6 py-4`); composer docked (`px-3.5 pt-1.5 pb-2`) |
| **Chat Landing (Desktop `>= md`)** | `max-w-[50.625rem]` (`810px`) | `px-4 sm:px-6 pt-[56px] pb-6` (3-row grid: `1fr auto 1fr`) |
| **Active Thread** | `max-w-[50.625rem]` (`810px`) | `px-4 sm:px-8 pt-5 md:pt-[86px] pb-8` |
| **Full Voice Mode** | `max-w-[740px]` | `px-4 sm:px-6 pt-2 md:pt-[52px] pb-3.5 sm:pb-5` |
| **Mobile Hubs (`Projects`, `Context`, `More`)** | `max-w-[1024px]` | `px-4 sm:px-6 pt-5 pb-10` |
| **Workspace Management Pages** | `max-w-[1024px]` | `px-4 sm:px-6 lg:px-10 pt-[56px] sm:pt-[52px] pb-16` |
| **Settings Dialog** | `max-w-[62rem]` (`992px`) | Mobile: full-bleed `h-dvh rounded-none`; Tablet+: `sm:h-[86vh] md:max-h-[82vh] sm:rounded-2xl` |

### 7.4 Border Radii & Component Heights
- **Radii:**
  - Composer card: `rounded-[24px] md:rounded-2xl` (hairline `1px` border + soft `.soodoh-composer-shadow*`).
  - Buttons & composer toolbar controls (`+`, model trigger, `Mic`, `Send`/`Voice`, Settings actions): `rounded-[8px]` (`--radius-md: 8px`, flat inset bottom bevel via `TactileButton` / `getTactileButtonClassName`).
  - Mobile top bar menu / capsule: `rounded-full` (split capsule inner seam `rounded-[6px]`).
  - Voice dock frame: `rounded-[14px]` housing concentric `rounded-[8px]` flat inset buttons.
  - Popovers, feature cards, toast notices: `rounded-xl` (`12px`).
  - Dialogs & modals: `rounded-2xl` (`16px`).
  - User message bubbles (normal & voice): `rounded-3xl` (`24px`).
- **Heights:**
  - Composer textarea line-height & bounds: `22px` min (1 line) → `154px` max (7 lines).
  - Composer buttons: `size-9` mobile / `size-8` desktop (`36px` / `32px`).
  - Voice dock buttons: `size-9` (`36px`).
  - Mobile top bar: `h-[58px]`; Desktop top bar: `h-[52px]`.
  - Menu row minimum height: `min-height: 36px; flex-shrink: 0;` (prevents vertical squishing inside constrained popovers).
  - Standard input / search bar: `h-[38px]` (`h-9` in modal forms).

### 7.5 Z-Index Layer Hierarchy
| Layer | Class | Components |
| :--- | :--- | :--- |
| Overlapping voice stage | `z-10` | Active `FullVoiceMode` gliding over mounted Normal Stage |
| Bottom composer dock / close | `z-20` | Active chat bottom composer, scroll-to-bottom pill |
| Persistent top bar | `z-30` | Desktop `<header data-chat-navigation-bar>` |
| In-page menus / slash palette | `z-40` | Slash command palette, toolbar menus |
| Popovers, modals & mobile drawer | `z-50` | Composer menus, `AccountMenu`, `SearchModal`, `SettingsDialog`, mobile drawer, toasts |
| Fixed sidebar context menus | `z-[60]` | Floating Project/Chat 3-dot menus crossing sidebar divider |

---

## 8. Apple-Grade Motion & Interaction Contract (`src/data/motionTokens.ts`)

### 8.1 Shared Motion Tokens
Import from `src/data/motionTokens.ts` — never invent ad-hoc bouncy springs:
- **`APPLE_SHEET_EASE`**: `[0.22, 1, 0.36, 1]` — crisp instant-start deceleration curve for popovers, modals, drawers, accordions, and height growth.
- **`APPLE_OUT_EASE`**: `[0.22, 1, 0.36, 1]` — crisp word/content reveals.
- **`APPLE_SPRING`**: `{ type: 'spring', stiffness: 620, damping: 42, mass: 0.62 }` — snappy critically damped spring for Normal ↔ Voice stage motion and voice dock entrance (zero rubbery wobble).
- **`APPLE_SNAPPY_SPRING`**: `{ type: 'spring', stiffness: 720, damping: 44, mass: 0.55 }` — instant tactile icon swaps (`Send` ↔ `AudioLines`, `Check`), switches, and compact popups.
- **`POPOVER_TRANSITION`**: Near-instant zero-bounce ease-out (`0.09s` enter / `0.06s` exit; always pair with `style={{ transformOrigin: ... }}` anchored to the trigger corner).
- **`MODAL_TRANSITION`**: Near-instant crisp scale/fade (`0.12s` enter / `0.08s` exit, `BACKDROP_TRANSITION`: `0.1s` fade).

### 8.2 Key Interaction Patterns
1. **Composer Mirror-Measured Smooth Height Growth (`ChatComposer.tsx`):**
   - Never call `el.style.height = 'auto'` on a height-transitioned `<textarea>` (breaks CSS transitions).
   - Measure text height using a hidden exact-metrics mirror `<div ref={mirrorRef}>` (`invisible absolute whitespace-pre-wrap break-words text-[15px] leading-[22px] max-h-[154px]`) paired with `ResizeObserver`.
   - Apply `style={{ height: \`${textareaHeight}px\` }}` on the wrapper div with `transition-[height] duration-[220ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none`.
2. **Inline Dictation Without Layout Jump:**
   - **No `"• Listening… ×"` pill banner** and **no `animate-ping` halo**.
   - Active mic button transitions via `AnimatePresence mode="popLayout"` to solid `bg-[#fa500f] text-white` with 4 white `2px`-wide bars animated strictly via GPU **`transform: scaleY(...)`** (`origin-center will-change-transform`).
   - Composer border shifts subtly to `border-[#fa500f]/45`, empty placeholder reads `"Listening…"` in `text-[#fa500f]/75`, and an `sr-only` `role="status"` live region informs screen readers.
3. **Send ↔ Full Voice Crossfade:**
   - Keep both inside a fixed `relative size-9 md:size-8 shrink-0` slot with `<AnimatePresence initial={false} mode="popLayout">` so nothing shifts horizontally as text is typed or cleared.
4. **Simultaneous Zero-Gap Normal ↔ Full Voice Transition (`MainCanvas.tsx`):**
   - **Never use `AnimatePresence mode="wait"`** between Normal and Voice stages (causes a sluggish exit-then-enter gap).
   - Keep the Normal Stage mounted in `absolute inset-0 flex flex-col` animating `opacity`, `y`, `scale`, and delayed `visibility: 'hidden'` + `pointer-events-none`.
   - Render `FullVoiceMode` inside an overlapping `<AnimatePresence initial={false}>` layer (`absolute inset-0 z-10`) so both enter/exit on frame 1 simultaneously.
5. **Single-Open Nested Dropdowns & Clean Un-Blurred Sidebar (`AccountMenu.tsx` + `Sidebar.tsx` + `DropdownMenu.tsx`):**
   - Only **one** submenu/view may be open at any time (`activeSub` state).
   - **Clean Crisp Sidebar Surface:** Do **not** blur or darken the sidebar or bottom action bar when `AccountMenu` opens — keep the sidebar sharp and clean in both Light and Dark themes; `AccountMenu` separates naturally via `.soodoh-menu` hairline border and ambient drop shadow.
   - **Long-Press & Context-Menu Chat Actions:** Long-pressing (`420ms`, cancelled on `>8px` scroll move) or right-clicking any chat row in desktop `Chats` or mobile `Recents` opens the exact same reusable `<DropdownMenu>` (`Rename`, `Pin / Unpin`, `Delete`) clamped cleanly inside viewport bounds, with inline renaming on both desktop and mobile.
   - **Desktop (`>= md`):** Hovering or clicking opens a floating sibling `<DropdownMenu>` alongside the parent menu with a safe hover bridge.
   - **Mobile (`< md`):** Never expand inline boxes inside a capped-height menu (causes sibling rows to squish), and **never use `AnimatePresence mode="wait"`** (creates a blank white frame on Back). Slide overlapping panels simultaneously (`mode="sync"`, `0.12s`/`0.09s`, outgoing panel `position: absolute` with `bg-[var(--bg-menu)]`) topped by `<DropdownMenuSubHeader>` (`← Workspaces`, `← Organizations`, `← Usage limits`, `← Support`).

### 8.3 Critical Motion Anti-Patterns (NEVER VIOLATE)
1. **NEVER use Framer Motion `layoutId` inside `Sidebar.tsx`** (collapsible/resizable parent causes stale rects and detaching pills). Use pure container-relative CSS `transform`.
2. **NEVER put `layoutId` on pixel `<canvas>` wrappers** (causes Chromium non-uniform scaling blur).
3. **NEVER call `ctx.rotate(tilt)` on the low-res pixel boxy sprite canvas** (creates jagged stair-step walls). Use pure axis-aligned integer-rounded spring bounce/squash/stretch only.
4. **Global Reduced Motion:** Keep `<MotionConfig reducedMotion="user">` in `App.tsx` and `@media (prefers-reduced-motion: reduce)` guards in `src/index.css`.

---

## 9. Component Blueprints (Current Canonical Patterns)

### 9.1 Elevated Composer Card (`ChatComposer.tsx`)
```tsx
<div
  data-chat-input-bar="true"
  data-dictating={dictating ? 'true' : undefined}
  className={`relative flex flex-col bg-[var(--bg-card)] rounded-[24px] md:rounded-2xl border transition-[border-color,box-shadow] duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] cursor-text ${
    dictating
      ? 'border-[#fa500f]/45 soodoh-composer-shadow-listening'
      : focused
        ? 'border-[var(--border-darker)] soodoh-composer-shadow-focus'
        : 'border-[var(--border-default)] soodoh-composer-shadow'
  }`}
>
  {/* Mirror-measured Row 1 textarea wrapper + fixed Row 2 toolbar (+, model, mic, send/voice) */}
</div>
```

### 9.2 Full Voice Mode Bottom Stage (`FullVoiceMode.tsx`)
```tsx
<motion.div
  initial={{ opacity: 0, y: 14, scale: 0.96 }}
  animate={{ opacity: 1, y: 0, scale: 1 }}
  transition={APPLE_SPRING}
  className="mx-auto flex w-full max-w-[740px] shrink-0 items-end justify-between gap-3 px-0 sm:px-3 pt-1 pb-1"
>
  <VoiceBlobCanvas
    phase={phase}
    levelRef={levelRef}
    tuner={tuner}
    micMuted={micMuted}
    voiceActive={voiceActive}
    onTapBlob={handleBlobTap}
    className="-ml-4 sm:-ml-5 w-[126px] h-[106px] sm:w-[144px] sm:h-[121px]"
  />

  <div className="mb-[2px] flex shrink-0 items-center justify-center gap-1 rounded-full border border-[var(--border-default)]/75 bg-[var(--bg-card)]/95 p-1 shadow-[0_4px_14px_-6px_rgba(15,23,42,0.12)] dark:shadow-[0_6px_18px_-6px_rgba(0,0,0,0.45)] backdrop-blur-md">
    {/* Speaker (size-9), Mic (size-9), Red Cut X (size-9 bg-[#dc2626] dark:bg-[#ef4444] text-white) */}
  </div>
</motion.div>
```

### 9.3 Flat Inset Buttons (`src/components/TactileButton.tsx`) & Reusable Dropdowns (`src/components/DropdownMenu.tsx`)
Reuse `TactileButton` (or `getTactileButtonClassName` for `<a>` links or motion-wrapped controls) across Settings, composer controls (`+`, model selector, `Mic`, `Send`, `Full Voice`), secondary toolbars, and Full Voice Mode dock buttons:
- **Geometry & Physics (`.tactile-btn` in `src/index.css`):** Flat `rounded-[8px]` with subtle bottom inset bevel (`inset 0 -1.5px 0 rgba(0,0,0,0.08)`), zero heavy outer drop shadows, instant `75ms` hover transition (`delay-1 hover:delay-0`), and crisp `:active` press (`scale: 0.97`, disabled on open popup triggers `[data-popup-trigger][data-state='open']`). Always wrap animated crossfade slots (`Send`/`Voice`) in `<motion.div>` rather than `<motion.button>`.
- **Variants:** `primary` (`#201f1c` light / `#f9f9fa` dark with `#101013` text), `ghost` (transparent at rest, subtle fill on hover and pressed/open — used for `+`, model selector, idle `Mic`, and theme toggles), `light` (`#fafafa` light / `#2c2c31` dark), `soft` (neutral stone), `danger` (flat red), `dangerSoft` (muted mic red tint), `accent` (**vermilion `#fa500f`** — used for Composer `Send`, `Open Full Voice Mode`, and active dictating `Mic`).
- **Dropdown Menu Primitives (`src/components/DropdownMenu.tsx`):** Always use `<DropdownMenu>`, `<DropdownMenuItem>`, `<DropdownMenuLink>`, `<DropdownMenuDivider>`, `<DropdownMenuLabel>`, and `<DropdownMenuSubHeader>` instead of hand-rolled menu boxes. Every row enforces `min-height: 36px; flex-shrink: 0;` and 3-column grid alignment (`min-content 1fr min-content`), with `--bg-menu` (`#ffffff` light / `#232327` dark), `rounded-[12px]`, `1px` `--border-default`, `padding: 10px 8px`, and hover `--menu-item-hover` (`75ms`). Support `destructive` items via `data-destructive="true"`.
```tsx
<DropdownMenu transformOrigin="bottom left" className="w-[240px]">
  <DropdownMenuLabel>Actions</DropdownMenuLabel>
  <DropdownMenuItem icon={<Pin className="size-4" />} label="Pin chat" onClick={onPin} />
  <DropdownMenuDivider />
  <DropdownMenuItem icon={<Trash2 className="size-4" />} label="Delete" destructive onClick={onDelete} />
</DropdownMenu>
```

### 9.4 Crisp Popover & Modal Wrappers
- **Popovers/Menus:** `<AnimatePresence>` + `<motion.div {...POPOVER_TRANSITION} style={{ transformOrigin: 'bottom left' }}>` with `soodoh-menu`.
- **Modals:** `<AnimatePresence>` + backdrop opacity fade (`0.18s APPLE_SHEET_EASE`) + panel `<motion.div {...MODAL_TRANSITION}>` with `rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)]`.

### 9.5 Popover & Dropdown Viewport Safety
- Composer `+` menu & Model selector menu anchor inside their button wrapper with bounded width (`w-[min(220px,calc(100vw-2rem))]` / `w-[min(256px,calc(100vw-88px))]`) and `max-h-[min(48dvh,220px)]`–`260px` scrollable body (`soodoh-scrollbar`).
- Toolbar dropdowns stacked left on mobile use `left-0 sm:left-auto sm:right-0 max-w-[calc(100vw-2rem)]`.
- Every popover/modal closes on outside `mousedown` AND `Escape`.

### 9.6 Hover-Only Row Chrome
```tsx
className={`transition-opacity duration-150 ${
  isMenuOpen
    ? 'opacity-100'
    : 'opacity-0 group-hover/item:opacity-100 focus-within:opacity-100'
}`}
```
Never write `opacity-100 lg:opacity-0`.

### 9.7 Horizontal Scrollable Filter / Settings Tabs
Use `flex-nowrap overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden` on the tab rail only—never scroll the search bar, title, or tab body horizontally.

### 9.8 Agentic Chat Trace & Live Demo (`src/components/AssistantTrace.tsx`)
- **Minimal Assistant Actions:** Assistant message action bar keeps **Rewrite**, **Copy**, **Read aloud**, and timestamp only (Thumbs Up / Thumbs Down removed for a cleaner editorial canvas).
- **Collapsible Summary Trigger:** Muted `text-[13.5px] font-medium text-[var(--text-muted)]` label (`"Ran a web search · Used 3 tools"`, `"Thought for 2s"`) with subtle right `ChevronRight` (`rotate-90` when open). Displays `.trace-shimmer` while actively streaming.
- **Smooth Accordion & Auto-Collapse:** `.trace-accordion` uses CSS `grid-template-rows: 0fr -> 1fr` (`200ms cubic-bezier(0.22, 1, 0.36, 1)`), disabled under `prefers-reduced-motion: reduce`. The trace **auto-expands live while streaming** and **automatically collapses as soon as reasoning completes** so only the clean response (and collapsible summary trigger) remain in focus.
- **Vertical Timeline Rail:** `w-4` icon slot (`pixelarticons`: `Brain`, `Plug`, `Globe`, `Calendar`, `Check`, active `#fa500f` `Spinner`) + `1px` vertical line (`bg-[var(--border-default)]`).
- **Compact Mobile & Tablet Source / Tool Cards:** `rounded-xl border-[0.5px] border-[var(--border-default)] bg-[var(--bg-card)] overflow-hidden` with `h-9 sm:h-10` query header (`N sources` mono counter) and scrollable compact source rows (`max-h-[212px]`, `16px` domain initial badge, single-line truncated title, muted domain, hover `ExternalLink`).
- **How to Start the Live Full Demo Chat:**
  - Click **`Try the live agent demo (thoughts & tools)`** on the desktop landing screen (or **`Try live agent demo`** on mobile landing).
  - Or type **`/demo`** inside the chat composer and send to watch thoughts, tool discovery, web search sources, Google Calendar tool results, and the structured answer stream live step-by-step.
  - Every normal message sent in the composer also attaches and streams a compact trace automatically.

---

## 10. Accessibility & Semantic HTML Rules

1. **Native Elements Only:** `<button type="button">`, `<a href>`, `<nav>`, `<main>`, `<aside>`, `<header>`, `<article>`, `<form>`. Never clickable `<div>`s.
2. **Explicit Accessible Names:** Every icon-only button requires a clear `aria-label` (e.g. `aria-label="Open Full Voice Mode"`, `aria-label="Dictate message"`, `aria-label="Exit Full Voice Mode"`).
3. **ARIA Disclosure & Live States:** `aria-haspopup="menu"`, `aria-expanded`, `role="menu"` / `"menuitem*"`, `role="tablist"` / `"tab"` / `aria-selected`, `role="switch"` / `aria-checked`, `role="dialog"` / `aria-modal="true"`, `aria-current="page"`, and `sr-only role="status" aria-live="polite"` for dictation status.
4. **Hidden Stage Accessibility:** When Normal Stage is visually hidden during Full Voice Mode, apply `aria-hidden`, `pointer-events-none`, and delayed `visibility: 'hidden'` so focus/clicks cannot leak behind the active stage.
5. **Focus & Keyboard:** `focus-visible:ring-2 focus-visible:ring-[var(--border-darker)]` (or `#fa500f/40` / `#dc2626/45` on accent/cut buttons). `⌘K`/`Ctrl+K` opens search; `Escape` closes modals, popovers, dictation, voice mode, and the mobile drawer.

---

## 11. Pre-Ship Checklist for Coding Agents

Before finishing any UI edit or new component in **soodoh**, verify every item:
- [ ] **Chat-only workspace:** Zero Code mode UI, zero `Work | Code` / `Chat | Code` switcher pills, zero dead Code types/constants.
- [ ] **`pixelarticons` only:** Every icon imported from `src/components/PixelIcons.tsx` (zero `lucide-react` imports in `src/`), sized cleanly (`16px`–`21px`) for crisp pixel edges.
- [ ] **Reusable `DropdownMenu` & single-open nesting:** Use `src/components/DropdownMenu.tsx` primitives with `flex-shrink: 0` / `min-height: 36px`; only 1 submenu open at a time (floating sibling on desktop, slide drill-down with Back header on mobile).
- [ ] **Synchronized theme switching:** Light / Dark / System toggles apply `html.theme-transitioning` smoothly with zero lagging surfaces and respect `prefers-reduced-motion`.
- [ ] **No bottom navbar & clean composer shadow:** Zero `MobileBottomNav` anywhere; soft non-clipping `.soodoh-composer-shadow*` on `[data-chat-input-bar]` in Light & Dark themes with safe-area bottom padding.
- [ ] **Real app back navigation:** `navStack` + browser `popstate` sync steps back cleanly across screens, deletes prune stale entries, and Back dismisses overlays first.
- [ ] **Semantic tokens only:** Zero hardcoded `bg-white`, `bg-black`, or theme-breaking colors.
- [ ] **Apple motion tokens:** Reuse `APPLE_SPRING`, `APPLE_SNAPPY_SPRING`, `APPLE_SHEET_EASE`, `POPOVER_TRANSITION`, `MODAL_TRANSITION`, and `.apple-press` / `.apple-press-soft`; wrap root in `<MotionConfig reducedMotion="user">`.
- [ ] **Simultaneous transitions:** Zero `mode="wait"` dead gaps between Normal & Voice modes.
- [ ] **No banned motion patterns:** Zero `layoutId` in `Sidebar.tsx`, zero `layoutId` on pixel `<canvas>` wrappers, zero `ctx.rotate` on pixel sprites.
- [ ] **No clutter chrome:** Zero `"Listening…"` pill banner or `animate-ping` halo in composer; zero voice-only top bar, status text, or avatar corner arrows in Full Voice Mode; hover-only row actions everywhere; no `Upgrade to Pro` banners.
- [ ] **Voice stage alignment:** Big `#fa500f` boxy voxel avatar left-aligned with transcript text and compact red-cut pill dock right-aligned on the exact same bottom baseline (`items-end justify-between`, `<= 2px` diff).
- [ ] **Zero overflow & `h-dvh`:** `document.documentElement.scrollWidth <= window.innerWidth` on `390×844` (Phone), `820×1180` (Tablet), and `1440×900` (Desktop); use `h-dvh`/`max-h-[90dvh]`, never `h-screen`.
- [ ] **Clean chat header & minimal response bar:** No `< Chat` pill on landing, no `<` back circle beside active chat titles, and zero Thumbs Up / Thumbs Down buttons beneath assistant replies.
- [ ] **Agentic trace auto-collapse & live demo:** `AssistantTrace` uses `pixelarticons` only, expands live during reasoning, **auto-collapses once reasoning completes**, and streams cleanly on sent prompts and `/demo`.
- [ ] **Long-press chat menu & clean sidebar:** Long-press / right-click on any chat (desktop & mobile) opens the shared `<DropdownMenu>` for Rename / Pin / Delete with inline rename; sidebar & bottom bar stay crisp with **no blur or darkening overlay** when `AccountMenu` opens; mobile `AccountMenu` uses `mode="sync"` overlapping slides with zero blank frames.
- [ ] **Instant Settings & snappy motion:** `SettingsDialog` and `SearchModal` are eagerly loaded (0ms click delay) and motion tokens use crisp `90ms–140ms` timings (expressive glide kept only where helpful, like Voice Mode and mobile drawer).
- [ ] **Build & tests green:** Unit tests, `compile_applet`, and `lint_applet` (`tsc --noEmit`) pass with zero console errors.
