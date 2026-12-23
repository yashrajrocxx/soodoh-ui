<div align="center">
  <img src="https://raw.githubusercontent.com/yashrajrocxx/soodoh-ui/refs/heads/main/public/soodoh-logo.svg" alt="Soodoh UI logo" width="84" height="84" />
  <h1>Soodoh UI</h1>
  <p>Tactile React UI component library and design system for AI workspaces, streaming agentic reasoning, live voice mode, and mobile-first research interfaces.</p>
  <p>
    <a href="https://www.npmjs.com/package/soodoh-ui">
      <img src="https://img.shields.io/npm/d18m/soodoh-ui?style=for-the-badge" alt="NPM Downloads" />
    </a>
  </p>
</div>

- **React 18 / 19 + TypeScript** (`strict: true`)
- **Semantic Light & Dark themes** powered by CSS custom properties
- **Tailwind CSS v4** source stylesheet (`soodoh-ui/tokens.css`) + standalone compiled CSS (`soodoh-ui/styles.css`)
- **Pixel-grid iconography** via `pixelarticons/react` + custom `SoodohMark` / `Ghost` glyphs
- **Motion choreography** via `motion/react` with critically damped springs and `prefers-reduced-motion` support

---

## Install

```bash
npm install soodoh-ui
```

Ensure peer dependencies are installed:

```bash
npm install react react-dom
```

---

## Quickstart

Import the stylesheet once at your application root:

```tsx
// Standalone compiled stylesheet (works in any React / Vite / Next.js app)
import "soodoh-ui/styles.css";

// Or uncompiled tokens + Tailwind v4 source stylesheet:
// import "soodoh-ui/tokens.css";
```

Wrap your root app in `<MotionConfig reducedMotion="user">` and compose components directly:

```tsx
import React, { useState } from "react";
import { MotionConfig } from "motion/react";
import "soodoh-ui/styles.css";
import {
  SoodohLogo,
  TactileButton,
  ChatComposer,
  AssistantTrace,
  type ModelId,
} from "soodoh-ui";

export function Workspace() {
  const [prompt, setPrompt] = useState("");
  const [model, setModel] = useState<ModelId>("fast");
  const [tools, setTools] = useState<string[]>(["web"]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-dvh bg-[var(--bg-subtle)] text-[var(--text-default)] p-6">
        <header className="mb-8 flex items-center justify-between">
          <SoodohLogo size="md" />
          <TactileButton variant="primary" size="sm">
            New Chat
          </TactileButton>
        </header>

        <main className="mx-auto max-w-[720px] space-y-6">
          <ChatComposer
            value={prompt}
            onChange={setPrompt}
            onSubmit={(text) => {
              console.log("Submitted:", text);
              setPrompt("");
            }}
            model={model}
            onModelChange={setModel}
            enabledTools={tools}
            onToggleTool={(id) =>
              setTools((prev) =>
                prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
              )
            }
          />

          <AssistantTrace
            defaultOpen
            trace={{
              summary: "Thought for 2s · Searched 2 sources",
              steps: [
                {
                  id: "s1",
                  type: "thought",
                  label: "Planned workspace lookup",
                  durationSec: 2,
                  detail: "Checked local context and selected relevant sources.",
                },
              ],
            }}
          />
        </main>
      </div>
    </MotionConfig>
  );
}
```

---

## Component Exports

| Category | Exports |
| :--- | :--- |
| **Controls & Menus** | `TactileButton`, `getTactileButtonClassName`, `DropdownMenu`, `DropdownMenuItem`, `DropdownMenuLabel`, `DropdownMenuDivider`, `DropdownMenuSubHeader`, `DropdownMenuLink` |
| **Chat, Agent & Voice** | `ChatComposer`, `AssistantTrace`, `VoiceBlobCanvas`, `NATIVE_MORPH_SPRING`, `FullVoiceMode` |
| **Workspace Shell & Views** | `Sidebar`, `MainCanvas`, `ProjectView`, `SecondaryViews`, `SkillsView`, `KnowledgeView`, `ConnectorsView`, `LibrariesView` |
| **Mobile Shell** | `MobileMenuGlyph`, `MobileTopBar`, `MobileProjectsHub`, `MobileContextHub`, `MobileMoreHub` |
| **Dialogs & Menus** | `AccountMenu`, `SettingsDialog`, `SearchModal`, `AccountSettingsModal`, `getInitials` |
| **Brand & Icons** | `SoodohLogo`, `SoodohMark`, `SoodohColorBars`, `AppsGridIcon`, `ContextNodesIcon`, `TemporaryChatIcon`, `SendArrowIcon`, `GoogleCalendarIcon`, `CodeModelCubeIcon`, `PixelIcons`, `Ghost` |
| **Data, Motion & Voice Helpers** | `workspaceData`, `motionTokens` (`APPLE_SPRING`, `APPLE_SNAPPY_SPRING`, `APPLE_SHEET_EASE`, `POPOVER_TRANSITION`, `CHECK_POP_MOTION`, `TAB_PANEL_MOTION`, `EXPAND_MOTION`, `MODAL_TRANSITION`, `BACKDROP_TRANSITION`), `navigationHistory`, `voiceEngine`, `boxyVoiceSprite` |
| **Utilities** | `cn`, `useCopyToClipboard` |

---

## Light & Dark Theme

Toggle themes by updating `document.documentElement`:

```ts
export function applyTheme(isDark: boolean) {
  const root = document.documentElement;
  root.classList.add("theme-transitioning");
  root.classList.toggle("dark", isDark);
  root.classList.toggle("light", !isDark);
  root.style.colorScheme = isDark ? "dark" : "light";
  window.setTimeout(() => root.classList.remove("theme-transitioning"), 140);
}
```

Key semantic CSS variables:
- Surfaces: `--bg-sidebar`, `--bg-sidebar-subtle`, `--bg-subtle`, `--bg-default`, `--bg-card`, `--bg-menu`, `--bg-input`, `--bg-input-soft`, `--bg-user-bubble`
- Borders: `--border-default`, `--border-darker`, `--basic-gray-alpha-4`, `--basic-gray-alpha-8`
- Text: `--text-default`, `--text-inverted`, `--text-subtle`, `--text-muted`, `--text-hint`
- Accent & states: `--brand-500` (`#fa500f`), `--switch-on`, `--state-ghost-hover`, `--state-soft`, `--state-primary`

---

## Documentation

- [npm Package (`soodoh-ui`)](https://www.npmjs.com/package/soodoh-ui) — install and version history
- [DESIGN.md](https://github.com/yashrajrocxx/soodoh-ui/blob/main/DESIGN.md) — complete visual, token, typography, spacing, and motion specification
- [docs/api.md](https://github.com/yashrajrocxx/soodoh-ui/blob/main/docs/api.md) — component API & usage reference
- [llms.txt](https://github.com/yashrajrocxx/soodoh-ui/blob/main/llms.txt) — concise AI coding agent context and rules

---

## Development

```bash
npm install
npm run dev      # Start interactive demo & docs server
npm run check    # TypeScript type check (tsc --noEmit)
npm run build    # Build demo app to demo-dist/
npm run package  # Build npm package to dist/ (ESM, CJS, .d.ts, styles.css, tokens.css)
```

---

## License

GPL-3.0-only. See [LICENSE](https://github.com/yashrajrocxx/soodoh-ui/blob/main/LICENSE).
