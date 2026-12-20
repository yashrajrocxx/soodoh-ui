# soodoh-ui API Reference

Complete reference for `soodoh-ui` React (18 / 19) + TypeScript exports.

## Installation

```bash
npm install soodoh-ui
```

Import styles once at your application root:

```tsx
import "soodoh-ui/styles.css"; // Standalone compiled CSS
// or
import "soodoh-ui/tokens.css"; // Uncompiled CSS tokens + Tailwind v4
```

Wrap the root app with `<MotionConfig reducedMotion="user">`.

---

## Controls & Menus

### `TactileButton`
Flat beveled button (`8px` radius, `scale: 0.97` active press).
- `variant`: `'primary' | 'ghost' | 'soft' | 'light' | 'accent' | 'danger' | 'dangerSoft'` (default: `'primary'`)
- `size`: `'xs' | 'sm' | 'md' | 'icon' | 'iconSm'` (default: `'md'`)
- Also exports `getTactileButtonClassName({ variant, size, className })`.

### `DropdownMenu`
Flat `12px`-radius menu container with 3-column grid rows (`icon | label | trailing`).
- `DropdownMenu`: accepts `transformOrigin`, standard motion `div` props.
- `DropdownMenuItem`: `icon?`, `label`, `trailing?`, `active?`, `destructive?`.
- `DropdownMenuLabel`: section heading text.
- `DropdownMenuDivider`: hairline horizontal rule.
- `DropdownMenuSubHeader`: `title`, `onBack`, `backAriaLabel?` for nested drill-down menus.
- `DropdownMenuLink`: anchor variant of `DropdownMenuItem`.

---

## Chat, Agent & Voice

### `ChatComposer`
Auto-expanding omnibox composer with slash commands (`/`), model selector, tool toggles, file attachments, inline voice dictation, and `FullVoiceMode` trigger.
- `value`, `onChange(next)`
- `onSubmit(prompt)`
- `model: ModelId`, `onModelChange(model)`
- `enabledTools: string[]`, `onToggleTool(toolId)`
- `onOpenFullVoice?()`, `morphLayoutId?`, `placeholder?`, `autoFocus?`

### `AssistantTrace`
Collapsible vertical reasoning timeline with shimmer active labels, expandable thought details, web search source cards, and tool result rows.
- `trace: AssistantTraceData` (`{ summary, totalDurationSec?, steps: TraceStep[] }`)
- `isStreaming?: boolean`
- `visibleSteps?: number`
- `defaultOpen?: boolean`

### `VoiceBlobCanvas`
3D-extruded boxy pixel-art voice companion canvas styled in `#fa500f`.
- `phase: VoiceStagePhase` (`'idle' | 'listening' | 'thinking' | 'speaking'`)
- `levelRef: React.MutableRefObject<number>`
- `tuner: VoiceTunerConfig` (default: `DEFAULT_VOICE_TUNER`)
- `micMuted?`, `voiceActive?`, `onTapBlob?`, `className?`

### `FullVoiceMode`
Full-screen interactive voice conversation mode with live audio activity detection, transcript turns, mute/speaker toggles, and barge-in.
- `onExit: () => void`
- `onCommitExchange?: (prompt: string, reply: string) => void`
- `morphLayoutId?: string`

---

## Workspace Shell & Views

- **`Sidebar`**: resizable desktop sidebar + mobile offcanvas drawer, thread list, pinning, inline rename/delete, project tree, context accordion, and `AccountMenu`. Accepts optional `exploreLinks?: ExploreRouteLink[]`.
- **`MainCanvas`**: primary chat & subview canvas with landing screen, streaming `AssistantTrace`, `FullVoiceMode`, `MobileTopBar`, and lazy-loaded `ProjectView` / `SecondaryViews`.
- **`MobileTopBar`**, **`MobileProjectsHub`**, **`MobileContextHub`**, **`MobileMoreHub`**, **`MobileMenuGlyph`**: mobile-first navigation chrome and hub cards.
- **`ProjectView`**: project header, inline rename/description edit, file upload list, scoped threads, and `ChatComposer`.
- **`SecondaryViews`**: handles `'apps' | 'extensions' | 'scheduled' | 'skills' | 'agents' | 'knowledge' | 'connectors' | 'libraries' | 'instructions'`.
- **`SkillsView`**, **`KnowledgeView`**, **`ConnectorsView`**, **`LibrariesView`**: standalone context views.
- **`AccountMenu`**: account popover with org/workspace switchers, Light/Dark/System theme picker, usage limits, support links, and optional `exploreLinks`.
- **`SettingsDialog`**: tabbed settings dialog (`'profile' | 'preferences' | 'voice' | 'notifications' | 'security' | 'privacy'`).
- **`SearchModal`**: `Cmd/Ctrl+K` fuzzy chat search modal.
- **`AccountSettingsModal`**: compact general/security settings dialog.

---

## Brand & Icons

- **`SoodohMark`**, **`SoodohLogo`** (`showText?`, `size?: 'sm' | 'md' | 'lg'`), **`SoodohColorBars`** (`compact?`)
- **`AppsGridIcon`**, **`ContextNodesIcon`**, **`TemporaryChatIcon`**, **`SendArrowIcon`**, **`GoogleCalendarIcon`**, **`CodeModelCubeIcon`**
- **`PixelIcons`** namespace (`pixelarticons/react`) + bespoke pixel-grid **`Ghost`**

---

## Motion, Navigation & Voice Helpers

- **`motionTokens`**: `APPLE_SPRING`, `APPLE_SNAPPY_SPRING`, `APPLE_SHEET_EASE`, `APPLE_OUT_EASE`, `POPOVER_TRANSITION`, `BACKDROP_TRANSITION`, `MODAL_TRANSITION`, `CHECK_POP_MOTION`, `EXPAND_MOTION`, `TAB_PANEL_MOTION`
- **`navigationHistory`**: `ROOT_NAV_ENTRY`, `pushNavEntry`, `popNavEntry`, `replaceTopNavEntry`, `pruneDeletedNavEntries`, `getFallbackBackEntry`, `getNavEntryToRestore`, `getBackTargetLabel`
- **`voiceEngine`** & **`boxyVoiceSprite`**: audio level metrics, spring physics, VAD, speech word tokenization, demo replies, and boxy sprite pose/face generators
- **`utils`**: `cn(...inputs)`, `useCopyToClipboard({ resetDelay? })`

See [DESIGN.md](../DESIGN.md) for full visual specifications and CSS custom property tables.
