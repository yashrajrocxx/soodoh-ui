/**
 * soodoh-ui — Soodoh Design System & Workspace Component Library
 * Extracted for clean composition across web apps, AI chat interfaces, and documentation hubs.
 */

export * from './utils';
export * from './components/SoodohIcons';

// Core UI Primitives
export * from './components/ui/Button';
export * from './components/ui/Badge';
export * from './components/ui/Switch';
export * from './components/ui/Input';
export * from './components/ui/FilterTabs';
export * from './components/ui/SegmentedControl';
export * from './components/ui/SurfaceCard';
export * from './components/ui/Modal';
export * from './components/ui/PopoverMenu';
export * from './components/ui/DataTable';
export * from './components/ui/CodeBlock';
export * from './components/ui/Toast';
export * from './components/ui/KpiCard';
export * from './components/ui/EmptyState';
export * from './components/ui/ToolDisclosure';
export * from './components/ui/ArtifactDrawer';
export * from './components/ui/WorkspaceCards';
export * from './components/ui/ComponentWorkbench';

// Marketing & Editorial Page Blocks
export * from './components/marketing/SpectrumDivider';
export * from './components/marketing/SiteNavbar';
export * from './components/marketing/HeroSection';
export * from './components/marketing/PillarShowcase';
export * from './components/marketing/DarkBand';
export * from './components/marketing/SiteFooter';

// Chat & AI Canvas Primitives
export * from './components/chat/ProseMarkdown';
export * from './components/chat/ChatMessageBubble';
export * from './components/chat/SuggestionList';
export * from './components/chat/ChatTopBar';

// Local Soodoh Agent Primitives
export * from './components/agent/ActionApprovalCard';
export * from './components/agent/MemoryLayerCard';
export * from './components/agent/LocalRuntimeStatus';
export * from './components/agent/TerminalBlock';

// Workspace Views & Shells
export { Sidebar } from './components/workspace/Sidebar';
export { MainCanvas } from './components/workspace/MainCanvas';
export { ChatComposer } from './components/workspace/ChatComposer';
export { ProjectView } from './components/workspace/ProjectView';
export { SecondaryViews } from './components/workspace/SecondaryViews';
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

// Workspace Data & State Helpers
export * from './data/workspaceData';
