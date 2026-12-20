/**
 * soodoh-ui — Soodoh UI Component Library & Design System
 * Tactile primitives, agentic surfaces, voice mode, and workspace views.
 */

export * from './utils';
export * from './components/SoodohIcons';
export * as PixelIcons from './components/PixelIcons';
export { Ghost } from './components/PixelIcons';

// Core Tactile UI Primitives
export * from './components/ui/TactileButton';
export * from './components/ui/DropdownMenu';

// Agentic Reasoning & Voice Primitives
export * from './components/agent/AssistantTrace';
export * from './components/agent/VoiceBlobCanvas';
export * from './components/agent/FullVoiceMode';

// Workspace Shell & Views
export { Sidebar } from './components/workspace/Sidebar';
export { MainCanvas } from './components/workspace/MainCanvas';
export { ChatComposer } from './components/workspace/ChatComposer';
export { ProjectView } from './components/workspace/ProjectView';
export { SecondaryViews } from './components/workspace/SecondaryViews';
export {
  MobileMenuGlyph,
  MobileTopBar,
  MobileProjectsHub,
  MobileContextHub,
  MobileMoreHub,
} from './components/workspace/MobileShell';
export {
  AccountMenu,
  type ThemePreference,
  type ExploreRouteLink,
} from './components/workspace/AccountMenu';
export {
  SettingsDialog,
  getInitials,
  type SettingsTabId,
  type UserProfile,
} from './components/workspace/SettingsDialog';
export {
  SearchModal,
  AccountSettingsModal,
} from './components/workspace/Modals';

// Context & Knowledge Subviews
export { SkillsView, type SkillItem } from './components/workspace/context/SkillsView';
export { KnowledgeView } from './components/workspace/context/KnowledgeView';
export { ConnectorsView, type ConnectorItem } from './components/workspace/context/ConnectorsView';
export { LibrariesView, type LibraryEntry } from './components/workspace/context/LibrariesView';

// Workspace Data, Motion Tokens, Navigation History & Voice Engine
export * from './data/workspaceData';
export * from './data/motionTokens';
export * from './data/navigationHistory';
export * from './data/voiceEngine';
export * from './data/boxyVoiceSprite';
