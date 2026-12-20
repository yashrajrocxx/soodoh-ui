import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bell,
  Check,
  Copy,
  KeyRound,
  Laptop,
  Mic,
  Moon,
  Search,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Sun,
  User,
  X,
} from '../PixelIcons';
import { MODEL_OPTIONS, ModelId, getInitials } from '../../data/workspaceData';
import {
  APPLE_SHEET_EASE,
  CHECK_POP_MOTION,
  MODAL_TRANSITION,
  POPOVER_TRANSITION,
  TAB_PANEL_MOTION,
} from '../../data/motionTokens';
import { ThemePreference } from './AccountMenu';
import { TactileButton, getTactileButtonClassName } from '../ui/TactileButton';

export type SettingsTabId =
  | 'profile'
  | 'preferences'
  | 'voice'
  | 'notifications'
  | 'security'
  | 'privacy';

export interface UserProfile {
  firstName: string;
  lastName: string;
  email: string;
  userId: string;
}

export { getInitials } from '../../data/workspaceData';

interface SettingsDialogProps {
  openTab: SettingsTabId | null;
  onClose: () => void;
  profile: UserProfile;
  onUpdateProfile: (next: UserProfile) => void;
  activeOrganization: string;
  activeWorkspace: string;
  theme: ThemePreference;
  onThemeChange: (theme: ThemePreference) => void;
  model: ModelId;
  onModelChange: (model: ModelId) => void;
  onExportWorkspaceData: () => void;
  onClearAllChats: () => void;
  onLogOut: () => void;
}

interface NavTabMeta {
  id: SettingsTabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_TABS: NavTabMeta[] = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'preferences', label: 'Preferences', icon: SlidersHorizontal },
  { id: 'voice', label: 'Voice dictation', icon: Mic },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'security', label: 'Security & Access', icon: Shield },
  { id: 'privacy', label: 'Privacy', icon: ShieldCheck },
];

interface SearchableSettingItem {
  id: string;
  label: string;
  tab: SettingsTabId;
  keywords: string;
}

const SEARCHABLE_SETTINGS: SearchableSettingItem[] = [
  { id: 'profile.account', label: 'Your Account (Name, Email, User ID)', tab: 'profile', keywords: 'email first name last name user id avatar profile' },
  { id: 'profile.email_preferences', label: 'Email preferences', tab: 'profile', keywords: 'communication emails notifications portal' },
  { id: 'profile.export', label: 'Export your personal data', tab: 'profile', keywords: 'export download data soodoh support json' },
  { id: 'profile.danger', label: 'Danger zone (Leave org, Delete account)', tab: 'profile', keywords: 'leave organization delete account danger' },
  { id: 'preferences.appearance', label: 'Appearance & Theme', tab: 'preferences', keywords: 'theme light dark system appearance' },
  { id: 'preferences.language', label: 'Language & Default Model', tab: 'preferences', keywords: 'language english french model fast large magistral' },
  { id: 'preferences.chat', label: 'Chat behavior', tab: 'preferences', keywords: 'enter send suggestions notifications sound' },
  { id: 'voice.dictation', label: 'Voice dictation & spoken language', tab: 'voice', keywords: 'voice mic dictation speech transcription punctuation shortcut' },
  { id: 'voice.audio', label: 'Audio input & microphone', tab: 'voice', keywords: 'microphone audio input device test' },
  { id: 'notifications.alerts', label: 'Desktop & scheduled alerts', tab: 'notifications', keywords: 'notifications push alerts desktop scheduled tasks digest' },
  { id: 'notifications.email', label: 'Weekly summary & security emails', tab: 'notifications', keywords: 'notifications email summary digest security alerts quiet hours' },
  { id: 'security.auth', label: 'Password, 2FA & Passkeys', tab: 'security', keywords: 'password two factor 2fa totp passkey touch id' },
  { id: 'security.sessions', label: 'Active sessions', tab: 'security', keywords: 'sessions devices sign out revoke chrome ios' },
  { id: 'privacy.training', label: 'Model training & data opt-out', tab: 'privacy', keywords: 'training opt out privacy model voice improve' },
  { id: 'privacy.retention', label: 'Chat history & memories', tab: 'privacy', keywords: 'history memories clear chats temporary retention' },
];

function SettingsSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-darker)] ${
        checked ? 'bg-[#fa500f]' : 'bg-[var(--border-darker)]'
      }`}
    >
      <span
        className={`inline-block size-3.5 rounded-full bg-white shadow-xs transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          checked ? 'translate-x-[18px]' : 'translate-x-[3px]'
        }`}
      />
    </button>
  );
}

export function SettingsDialog({
  openTab,
  onClose,
  profile,
  onUpdateProfile,
  activeOrganization,
  activeWorkspace,
  theme,
  onThemeChange,
  model,
  onModelChange,
  onExportWorkspaceData,
  onClearAllChats,
  onLogOut,
}: SettingsDialogProps) {
  const [activeTab, setActiveTab] = useState<SettingsTabId>(openTab ?? 'profile');
  const [searchQuery, setSearchQuery] = useState('');

  // Profile form state
  const [email, setEmail] = useState(profile.email);
  const [firstName, setFirstName] = useState(profile.firstName);
  const [lastName, setLastName] = useState(profile.lastName);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileSaved, setProfileSaved] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [exportedTarget, setExportedTarget] = useState<'soodoh' | 'support' | null>(null);
  const [dangerConfirm, setDangerConfirm] = useState<'leave' | 'delete' | null>(null);
  const [dangerMessage, setDangerMessage] = useState<string | null>(null);

  // Preferences state
  const [language, setLanguage] = useState('English (US)');
  const [enterToSend, setEnterToSend] = useState(true);
  const [followUpSuggestions, setFollowUpSuggestions] = useState(true);
  const [taskChimes, setTaskChimes] = useState(false);

  // Voice dictation state
  const [dictationEnabled, setDictationEnabled] = useState(true);
  const [spokenLanguage, setSpokenLanguage] = useState('Auto-detect');
  const [autoPunctuation, setAutoPunctuation] = useState(true);
  const [pushToTalkKey, setPushToTalkKey] = useState('Hold Space');
  const [micDevice, setMicDevice] = useState('Default — Built-in Microphone');
  const [testingMic, setTestingMic] = useState(false);

  // Notifications state
  const [desktopAlerts, setDesktopAlerts] = useState(true);
  const [scheduledAlerts, setScheduledAlerts] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(false);
  const [securityEmails, setSecurityEmails] = useState(true);
  const [quietHours, setQuietHours] = useState('Off');

  // Security & Access state
  const [twoFactor, setTwoFactor] = useState(true);
  const [passkeys, setPasskeys] = useState(['MacBook Pro · Touch ID']);
  const [changingPassword, setChangingPassword] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSaved, setPasswordSaved] = useState(false);
  const [sessions, setSessions] = useState([
    { id: 'sess-1', device: 'Chrome on macOS', location: 'San Francisco, US · Current session', current: true },
    { id: 'sess-2', device: 'soodoh iOS App', location: 'San Francisco, US · Active 2h ago', current: false },
  ]);

  // Privacy state
  const [optOutTraining, setOptOutTraining] = useState(true);
  const [improveVoice, setImproveVoice] = useState(false);
  const [defaultTempChat, setDefaultTempChat] = useState(false);
  const [memoriesEnabled, setMemoriesEnabled] = useState(true);
  const [confirmClearChats, setConfirmClearChats] = useState(false);
  const [chatsCleared, setChatsCleared] = useState(false);

  // Mobile horizontal tab bar scroll fade indicators
  const tabsNavRef = useRef<HTMLElement>(null);
  const [tabsCanScrollLeft, setTabsCanScrollLeft] = useState(false);
  const [tabsCanScrollRight, setTabsCanScrollRight] = useState(false);

  const syncTabScrollFades = useCallback(() => {
    const el = tabsNavRef.current;
    if (!el) return;
    setTabsCanScrollLeft(el.scrollLeft > 4);
    setTabsCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    if (openTab) {
      setActiveTab(openTab);
      setSearchQuery('');
      setProfileError(null);
      setPasswordError(null);
      setNewPassword('');
      setChangingPassword(false);
      setDangerConfirm(null);
      setDangerMessage(null);
      setConfirmClearChats(false);
    }
  }, [openTab]);

  useEffect(() => {
    if (!openTab) return;
    const raf = window.requestAnimationFrame(syncTabScrollFades);
    window.addEventListener('resize', syncTabScrollFades);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', syncTabScrollFades);
    };
  }, [openTab, syncTabScrollFades]);

  useEffect(() => {
    if (!openTab) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [openTab, onClose]);

  useEffect(() => {
    setEmail(profile.email);
    setFirstName(profile.firstName);
    setLastName(profile.lastName);
  }, [profile]);

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return SEARCHABLE_SETTINGS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.keywords.includes(q) ||
        item.tab.includes(q)
    );
  }, [searchQuery]);

  const shortUserId = `${profile.userId.slice(0, 8)}...${profile.userId.slice(-8)}`;

  const fullName = `${profile.firstName} ${profile.lastName}`.trim() || 'Soodoh User';
  const initials = getInitials(profile.firstName, profile.lastName);
  const draftInitials = getInitials(firstName, lastName);
  const activeTabMeta = NAV_TABS.find((t) => t.id === activeTab) ?? NAV_TABS[0];

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    const cleanFirst = firstName.trim();
    const cleanLast = lastName.trim();

    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setProfileError('Please enter a valid email address.');
      setProfileSaved(false);
      return;
    }
    if (!cleanFirst) {
      setProfileError('First name is required.');
      setProfileSaved(false);
      return;
    }

    setProfileError(null);
    onUpdateProfile({
      ...profile,
      email: cleanEmail,
      firstName: cleanFirst,
      lastName: cleanLast,
    });
    setProfileSaved(true);
    window.setTimeout(() => setProfileSaved(false), 2000);
  };

  const handleCopyUserId = () => {
    navigator.clipboard?.writeText(profile.userId).catch(() => {});
    setCopiedId(true);
    window.setTimeout(() => setCopiedId(false), 1800);
  };

  const handleExport = (target: 'soodoh' | 'support') => {
    if (target === 'soodoh') {
      onExportWorkspaceData();
    }
    setExportedTarget(target);
    window.setTimeout(() => setExportedTarget(null), 2200);
  };

  return (
    <AnimatePresence>
    {openTab && (
    <motion.div
      key="settings-dialog-backdrop"
      data-state="open"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.1, ease: APPLE_SHEET_EASE }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/25 dark:bg-black/55 p-0 sm:p-4 md:p-6 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <motion.div
        key="settings-dialog-panel"
        {...MODAL_TRANSITION}
        role="dialog"
        aria-modal="true"
        aria-labelledby="soodoh-settings-dialog-title"
        onClick={(e) => e.stopPropagation()}
        className="relative flex h-dvh max-h-dvh sm:h-[86vh] sm:max-h-[86vh] md:h-full md:max-h-[82vh] w-full min-w-0 max-w-[62rem] flex-col md:flex-row overflow-hidden rounded-none sm:rounded-2xl border-0 sm:border-[0.5px] border-[var(--border-default)] bg-[var(--bg-default)] text-[var(--text-default)] shadow-[0_24px_64px_-16px_rgba(15,23,42,0.22)] dark:shadow-[0_24px_64px_-16px_rgba(0,0,0,0.65)] focus:outline-none"
      >
        {/* Top-Right Close Button (Tablet & Desktop) */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="hidden md:flex absolute top-4 right-4 z-20 size-7 items-center justify-center rounded-sm text-[var(--text-subtle)] opacity-75 transition-opacity hover:opacity-100 hover:bg-[var(--state-ghost-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-darker)] cursor-pointer"
        >
          <X className="size-4 stroke-[1.75]" />
          <span className="sr-only">Close</span>
        </button>

        {/* Left Settings Sidebar (Top Fixed Header/Search + Isolated Horizontal Scrollable Tab Strip on Mobile) */}
        <div className="flex w-full min-w-0 max-w-full shrink-0 flex-col gap-3 md:gap-5 bg-[var(--bg-settings-nav)] border-b-[0.5px] md:border-b-0 md:border-r-[0.5px] border-[var(--border-default)] p-3 sm:p-4 md:p-3 md:h-full md:w-[208px] lg:w-[220px]">
          {/* Mobile Header Row: Mini User Profile + Non-Overlapping Close Button (Strictly Stationary) */}
          <div className="flex md:hidden w-full min-w-0 items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex size-8 shrink-0 aspect-square items-center justify-center rounded-lg bg-[#E8E1D7] text-xs font-semibold text-[#1a1a19]">
                {initials}
              </div>
              <div className="flex min-w-0 flex-col gap-0.5 leading-none">
                <div className="truncate text-sm font-semibold text-[var(--text-default)]">
                  Settings
                </div>
                <div className="truncate text-[11px] text-[var(--text-muted)]">
                  {profile.email}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close settings"
              className="flex size-8 shrink-0 items-center justify-center rounded-md text-[var(--text-subtle)] transition-colors hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-darker)] cursor-pointer"
            >
              <X className="size-4 stroke-[1.75]" />
            </button>
          </div>

          {/* Desktop/Tablet Mini User Header */}
          <div className="hidden md:flex items-center gap-2.5 px-0.5 pt-0.5">
            <div className="flex size-8 shrink-0 aspect-square items-center justify-center rounded-lg bg-[#E8E1D7] text-xs font-semibold text-[#1a1a19]">
              {initials}
            </div>
            <div className="flex flex-col gap-0.5 overflow-hidden leading-none">
              <div className="truncate text-xs font-medium text-[var(--text-default)]">
                {fullName}
              </div>
              <div className="truncate text-[11px] text-[var(--text-muted)]">
                {profile.email}
              </div>
            </div>
          </div>

          {/* Search Settings Input (Strictly Stationary) */}
          <div className="relative w-full min-w-0">
            <div className="flex w-full min-w-0 items-center rounded-md bg-[var(--bg-input-soft)] px-2.5 transition-shadow focus-within:ring-1 focus-within:ring-[var(--border-darker)]">
              <Search className="size-3.5 shrink-0 text-[var(--text-muted)] me-2" />
              <input
                role="combobox"
                aria-expanded={searchMatches.length > 0}
                aria-autocomplete="list"
                aria-label="Search settings"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search settings"
                className="h-[34px] w-full min-w-0 bg-transparent text-sm text-[var(--text-default)] placeholder:text-[var(--text-muted)] focus:outline-none [&::-webkit-search-cancel-button]:hidden"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearchQuery('')}
                  className="ms-1 flex size-5 shrink-0 items-center justify-center rounded text-[var(--text-muted)] hover:text-[var(--text-default)] cursor-pointer"
                >
                  <X className="size-3" />
                </button>
              )}
            </div>

            <AnimatePresence>
            {searchQuery.trim().length > 0 && (
              <motion.div
                key="settings-search-results"
                {...POPOVER_TRANSITION}
                style={{ transformOrigin: 'top center' }}
                className="absolute left-0 right-0 top-[calc(100%+4px)] z-30 max-h-56 overflow-y-auto rounded-lg border border-[var(--border-default)] bg-[var(--bg-card)] p-1 shadow-lg"
              >
                {searchMatches.length === 0 ? (
                  <div className="px-2.5 py-2 text-xs text-[var(--text-muted)]">
                    No settings found
                  </div>
                ) : (
                  searchMatches.map((match) => (
                    <button
                      key={match.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(match.tab);
                        setSearchQuery('');
                      }}
                      className="flex w-full flex-col rounded-md px-2.5 py-1.5 text-left hover:bg-[var(--state-soft)] cursor-pointer"
                    >
                      <span className="text-xs font-medium text-[var(--text-default)]">
                        {match.label}
                      </span>
                      <span className="text-[11px] capitalize text-[var(--text-muted)]">
                        {NAV_TABS.find((t) => t.id === match.tab)?.label}
                      </span>
                    </button>
                  ))
                )}
              </motion.div>
            )}
            </AnimatePresence>
          </div>

          {/* Navigation Tabs (ONLY this strip scrolls horizontally on mobile; vertical rail on tablet/desktop) */}
          <div className="relative w-full min-w-0 md:flex-1 md:min-h-0">
            <nav
              ref={tabsNavRef}
              aria-label="Settings sections"
              data-settings-tabs="true"
              onScroll={syncTabScrollFades}
              className="flex w-full min-w-0 flex-row md:flex-col flex-nowrap overflow-x-auto overflow-y-hidden md:overflow-x-visible md:overflow-y-auto overscroll-x-contain touch-pan-x gap-1 pb-0.5 md:pb-0 md:h-full [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {NAV_TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    data-active={isActive ? 'true' : 'false'}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={(e) => {
                      setActiveTab(tab.id);
                      if (window.innerWidth < 768) {
                        e.currentTarget.scrollIntoView({
                          behavior: 'smooth',
                          inline: 'center',
                          block: 'nearest',
                        });
                      }
                    }}
                    className={`flex h-8 shrink-0 whitespace-nowrap items-center gap-2 rounded-md px-2.5 md:px-2 text-left text-[13.5px] md:text-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--border-darker)] cursor-pointer ${
                      isActive
                        ? 'bg-[var(--state-soft)] font-medium text-[var(--text-default)]'
                        : 'font-normal text-[var(--text-default)] hover:bg-[var(--state-soft)]'
                    }`}
                  >
                    <Icon className="size-4 shrink-0 text-[var(--text-subtle)] stroke-[1.65]" />
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Mobile horizontal scroll edge fades */}
            {tabsCanScrollLeft && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-[var(--bg-settings-nav)] to-transparent md:hidden"
              />
            )}
            {tabsCanScrollRight && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-[var(--bg-settings-nav)] to-transparent md:hidden"
              />
            )}
          </div>
        </div>

        {/* Right Scrollable Content Pane (Strictly Vertical Scroll Only — Zero Horizontal Movement) */}
        <div className="relative flex flex-1 min-w-0 min-h-0 w-full flex-col overflow-hidden bg-[var(--bg-subtle)]">
          {/* Active Section Title (Strictly Stationary) */}
          <div className="shrink-0 w-full min-w-0 overflow-hidden px-4 pt-4 pb-3 sm:px-5 sm:pt-5 sm:pb-4 md:p-6 md:pb-5">
            <h2
              id="soodoh-settings-dialog-title"
              className="truncate text-base sm:text-lg leading-none font-semibold tracking-tight text-[var(--text-default)]"
            >
              {activeTabMeta.label}
            </h2>
          </div>

          {/* Section Cards Scroll Area (Vertical Only) */}
          <div
            data-settings-content="true"
            className="min-h-0 min-w-0 w-full flex-1 overflow-y-auto overflow-x-hidden overscroll-y-contain px-4 pb-6 sm:px-5 md:px-6 soodoh-scrollbar"
          >
            <motion.div key={`settings-tab-panel-${activeTab}`} {...TAB_PANEL_MOTION}>
            {/* ==================== TAB 1: PROFILE ==================== */}
            {activeTab === 'profile' && (
              <div className="flex min-w-0 flex-col gap-5 sm:gap-6">
                {/* Card 1: Your Account */}
                <form onSubmit={handleProfileSubmit} noValidate>
                  <div
                    data-settings-search-id="profile.account"
                    className="overflow-hidden rounded-lg border-[0.5px] border-[var(--border-default)] bg-[var(--bg-card)] px-4 py-5 sm:px-5 sm:py-6 pb-0 sm:pb-0 shadow-xs"
                  >
                    <div className="mb-6 flex items-center justify-between gap-2">
                      <h3 className="m-0 p-0 text-[15px] font-semibold text-[var(--text-default)]">
                        Your Account
                      </h3>
                      <AnimatePresence>
                      {profileSaved && (
                        <motion.span
                          key="profile-saved-badge"
                          {...CHECK_POP_MOTION}
                          className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400"
                        >
                          <Check className="size-3.5" />
                          Profile updated
                        </motion.span>
                      )}
                      </AnimatePresence>
                    </div>

                    {profileError && (
                      <div
                        role="alert"
                        className="mb-4 rounded-md border border-[#dc2626]/30 bg-[#dc2626]/8 px-3 py-2 text-xs font-medium text-[#dc2626] dark:text-[#f87171]"
                      >
                        {profileError}
                      </div>
                    )}

                    <div className="flex flex-col gap-4">
                      {/* Avatar + Email */}
                      <div className="flex flex-col md:flex-row items-start md:items-center gap-4 w-full">
                        <div className="flex size-16 shrink-0 aspect-square items-center justify-center rounded-lg bg-[#E8E1D7] text-2xl font-semibold text-[#1a1a19]">
                          {draftInitials}
                        </div>
                        <div className="flex w-full flex-1 flex-col gap-2">
                          <label
                            htmlFor="settings-email"
                            className="block text-sm font-medium leading-5 text-[var(--text-default)]"
                          >
                            Email
                          </label>
                          <input
                            id="settings-email"
                            name="traits.email"
                            type="email"
                            value={email}
                            onChange={(e) => {
                              setEmail(e.target.value);
                              setProfileError(null);
                            }}
                            className="h-[38px] w-full rounded-md border border-[var(--border-darker)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-default)] outline-hidden transition-shadow focus:border-[var(--text-subtle)] focus:ring-2 focus:ring-[var(--border-default)]"
                          />
                        </div>
                      </div>

                      {/* First name + Last name */}
                      <div className="flex flex-col md:flex-row gap-4 w-full">
                        <div className="flex flex-1 flex-col gap-2">
                          <label
                            htmlFor="settings-first-name"
                            className="block text-sm font-medium leading-5 text-[var(--text-default)]"
                          >
                            First name
                          </label>
                          <input
                            id="settings-first-name"
                            name="traits.name.first"
                            type="text"
                            value={firstName}
                            onChange={(e) => {
                              setFirstName(e.target.value);
                              setProfileError(null);
                            }}
                            className="h-[38px] w-full rounded-md border border-[var(--border-darker)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-default)] outline-hidden transition-shadow focus:border-[var(--text-subtle)] focus:ring-2 focus:ring-[var(--border-default)]"
                          />
                        </div>
                        <div className="flex flex-1 flex-col gap-2">
                          <label
                            htmlFor="settings-last-name"
                            className="block text-sm font-medium leading-5 text-[var(--text-default)]"
                          >
                            Last name
                          </label>
                          <input
                            id="settings-last-name"
                            name="traits.name.last"
                            type="text"
                            value={lastName}
                            onChange={(e) => setLastName(e.target.value)}
                            className="h-[38px] w-full rounded-md border border-[var(--border-darker)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-default)] outline-hidden transition-shadow focus:border-[var(--text-subtle)] focus:ring-2 focus:ring-[var(--border-default)]"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Card Footer Bar: User ID + Update profile */}
                    <div className="-mx-4 sm:-mx-5 mt-6 border-t-[0.5px] border-[var(--border-default)] bg-[var(--bg-subtle)]/50 p-4">
                      <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4 w-full">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-1 sm:gap-3 min-w-0">
                          <span className="text-xs text-[var(--text-muted)]">User ID</span>
                          <span className="inline-flex max-w-full items-center gap-1.5 rounded-sm bg-[var(--bg-settings-nav)] px-1.5 py-0.5 font-mono text-xs whitespace-nowrap text-[var(--text-muted)]">
                            <button
                              type="button"
                              aria-label="Copy text"
                              onClick={handleCopyUserId}
                              className="flex size-7 items-center justify-center rounded-md text-[var(--text-subtle)] transition-colors hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] cursor-pointer"
                            >
                              {copiedId ? (
                                <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                              ) : (
                                <Copy className="size-3.5" />
                              )}
                            </button>
                            <span className="pe-1 truncate">{shortUserId}</span>
                          </span>
                        </div>

                        <TactileButton
                          type="submit"
                          variant="primary"
                          size="md"
                          className="w-full sm:w-auto"
                        >
                          Update profile
                        </TactileButton>
                      </div>
                    </div>
                  </div>
                </form>

                {/* Card 2: Communication settings */}
                <div className="overflow-hidden rounded-lg border-[0.5px] border-[var(--border-default)] bg-[var(--bg-card)] px-4 py-5 sm:px-5 sm:py-6 shadow-xs">
                  <div className="mb-5 sm:mb-6">
                    <h3 className="m-0 p-0 text-[15px] font-semibold text-[var(--text-default)]">
                      Communication settings
                    </h3>
                  </div>

                  <div
                    data-settings-search-id="profile.email_preferences"
                    className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between"
                  >
                    <div className="flex flex-col gap-0.5">
                      <h4 className="text-sm font-medium leading-5 text-[var(--text-default)]">
                        Email preferences
                      </h4>
                      <p className="text-xs text-[var(--text-muted)]">
                        Manage the emails that you receive from us.
                      </p>
                    </div>
                    <a
                      href="https://soodoh.ai/unsubscribe"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={getTactileButtonClassName({
                        variant: 'soft',
                        size: 'md',
                        className: 'w-full sm:w-auto',
                      })}
                    >
                      Go to email preferences portal
                    </a>
                  </div>
                </div>

                {/* Card 3: Export your personal data */}
                <div
                  data-settings-search-id="profile.export"
                  className="overflow-hidden rounded-lg border-[0.5px] border-[var(--border-default)] bg-[var(--bg-card)] px-4 py-5 sm:px-5 sm:py-6 shadow-xs"
                >
                  <div className="mb-6 flex flex-col gap-1">
                    <h3 className="m-0 p-0 text-[15px] font-semibold text-[var(--text-default)]">
                      Export your personal data
                    </h3>
                    <p className="text-xs text-[var(--text-muted)]">
                      Export easily for each Soodoh AI product your personal data.
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                      <div className="flex flex-col gap-0.5">
                        <h4 className="text-sm font-medium leading-5 text-[var(--text-default)]">
                          Soodoh
                        </h4>
                        <p className="text-xs text-[var(--text-muted)]">
                          Export your Soodoh personal data.
                        </p>
                      </div>
                      <TactileButton
                        variant="primary"
                        size="md"
                        onClick={() => handleExport('soodoh')}
                        className="w-full sm:w-auto min-w-[92px]"
                      >
                        {exportedTarget === 'soodoh' ? (
                          <>
                            <Check className="size-3.5" />
                            Exported
                          </>
                        ) : (
                          'Export'
                        )}
                      </TactileButton>
                    </div>

                    <div className="mt-4 flex flex-col gap-3 border-t border-[var(--border-default)] pt-4 md:flex-row md:items-center md:justify-between">
                      <div className="flex flex-col gap-0.5">
                        <h4 className="text-sm font-medium leading-5 text-[var(--text-default)]">
                          Support
                        </h4>
                        <p className="text-xs text-[var(--text-muted)]">
                          Export the data you shared through our live support.
                        </p>
                      </div>
                      <TactileButton
                        variant="primary"
                        size="md"
                        onClick={() => handleExport('support')}
                        className="w-full sm:w-auto min-w-[92px]"
                      >
                        {exportedTarget === 'support' ? (
                          <>
                            <Check className="size-3.5" />
                            Requested
                          </>
                        ) : (
                          'Export'
                        )}
                      </TactileButton>
                    </div>
                  </div>
                </div>

                {/* Card 4: Danger zone */}
                <div className="overflow-hidden rounded-lg border-[0.5px] border-[var(--border-default)] bg-[var(--bg-card)] px-4 py-5 sm:px-5 sm:py-6 shadow-xs">
                  <div className="mb-6">
                    <h3 className="m-0 p-0 text-[15px] font-semibold text-[var(--text-default)]">
                      Danger zone
                    </h3>
                  </div>

                  {dangerMessage && (
                    <div className="mb-4 rounded-md border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3 py-2 text-xs text-[var(--text-subtle)]">
                      {dangerMessage}
                    </div>
                  )}

                  <div className="space-y-4">
                    <div
                      data-settings-search-id="profile.leave_org"
                      className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between"
                    >
                      <h4 className="text-sm font-medium leading-5 text-[var(--text-default)]">
                        Leave organization
                      </h4>
                      {dangerConfirm === 'leave' ? (
                        <div className="flex items-center gap-2">
                          <TactileButton
                            variant="soft"
                            size="sm"
                            onClick={() => setDangerConfirm(null)}
                          >
                            Cancel
                          </TactileButton>
                          <TactileButton
                            variant="danger"
                            size="sm"
                            onClick={() => {
                              setDangerConfirm(null);
                              setDangerMessage(
                                `You are the sole owner of "${activeOrganization}". Transfer ownership before leaving.`
                              );
                            }}
                          >
                            Confirm leave
                          </TactileButton>
                        </div>
                      ) : (
                        <TactileButton
                          variant="danger"
                          size="md"
                          onClick={() => setDangerConfirm('leave')}
                          className="w-full sm:w-auto"
                        >
                          Leave organization
                        </TactileButton>
                      )}
                    </div>

                    <div
                      data-settings-search-id="profile.delete_account"
                      className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between"
                    >
                      <h4 className="text-sm font-medium leading-5 text-[var(--text-default)]">
                        Account deletion
                      </h4>
                      {dangerConfirm === 'delete' ? (
                        <div className="flex items-center gap-2">
                          <TactileButton
                            variant="soft"
                            size="sm"
                            onClick={() => setDangerConfirm(null)}
                          >
                            Cancel
                          </TactileButton>
                          <TactileButton
                            variant="danger"
                            size="sm"
                            onClick={() => {
                              setDangerConfirm(null);
                              onLogOut();
                              onClose();
                            }}
                          >
                            Confirm delete
                          </TactileButton>
                        </div>
                      ) : (
                        <TactileButton
                          variant="danger"
                          size="md"
                          onClick={() => setDangerConfirm('delete')}
                          className="w-full sm:w-auto"
                        >
                          Delete account
                        </TactileButton>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ==================== TAB 2: PREFERENCES ==================== */}
            {activeTab === 'preferences' && (
              <div className="flex flex-col gap-5 sm:gap-6">
                {/* Appearance Card */}
                <div className="overflow-hidden rounded-lg border-[0.5px] border-[var(--border-default)] bg-[var(--bg-card)] px-4 py-5 sm:px-5 sm:py-6 shadow-xs">
                  <div className="mb-5">
                    <h3 className="text-[15px] font-semibold text-[var(--text-default)]">
                      Appearance
                    </h3>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      Choose how soodoh looks across light and dark modes.
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2 sm:gap-3">
                    {(
                      [
                        { id: 'light', label: 'Light', icon: Sun },
                        { id: 'dark', label: 'Dark', icon: Moon },
                        { id: 'system', label: 'System', icon: Laptop },
                      ] as const
                    ).map((opt) => {
                      const Icon = opt.icon;
                      const selected = theme === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => onThemeChange(opt.id)}
                          className={`flex flex-col items-center justify-center gap-2 rounded-lg border px-2 py-3 sm:px-3 sm:py-4 text-xs sm:text-sm transition-colors cursor-pointer ${
                            selected
                              ? 'border-[#fa500f] bg-[#fa500f]/6 font-medium text-[var(--text-default)]'
                              : 'border-[var(--border-default)] bg-[var(--bg-subtle)] text-[var(--text-subtle)] hover:border-[var(--border-darker)] hover:text-[var(--text-default)]'
                          }`}
                        >
                          <Icon className="size-4 stroke-[1.75]" />
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Language & Default Model Card */}
                <div className="overflow-hidden rounded-lg border-[0.5px] border-[var(--border-default)] bg-[var(--bg-card)] px-4 py-5 sm:px-5 sm:py-6 shadow-xs">
                  <h3 className="mb-5 text-[15px] font-semibold text-[var(--text-default)]">
                    Language &amp; Model
                  </h3>
                  <div className="space-y-4">
                    <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                      <div>
                        <div className="text-sm font-medium text-[var(--text-default)]">
                          Interface language
                        </div>
                        <p className="text-xs text-[var(--text-muted)]">
                          Display language for menus, labels, and system prompts.
                        </p>
                      </div>
                      <select
                        aria-label="Interface language"
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="h-9 w-full md:w-auto rounded-md border border-[var(--border-darker)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-default)] focus:outline-none"
                      >
                        <option>English (US)</option>
                        <option>Français</option>
                        <option>Deutsch</option>
                        <option>Español</option>
                        <option>日本語</option>
                      </select>
                    </div>

                    <div className="flex flex-col gap-2 border-t border-[var(--border-default)] pt-4 md:flex-row md:items-center md:justify-between">
                      <div>
                        <div className="text-sm font-medium text-[var(--text-default)]">
                          Default model
                        </div>
                        <p className="text-xs text-[var(--text-muted)]">
                          Pre-selected model when starting a new chat.
                        </p>
                      </div>
                      <select
                        aria-label="Default model"
                        value={model}
                        onChange={(e) => onModelChange(e.target.value as ModelId)}
                        className="h-9 w-full md:w-auto rounded-md border border-[var(--border-darker)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-default)] focus:outline-none"
                      >
                        {MODEL_OPTIONS.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label} ({opt.speedLabel})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Chat Behavior Card */}
                <div className="overflow-hidden rounded-lg border-[0.5px] border-[var(--border-default)] bg-[var(--bg-card)] px-4 py-5 sm:px-5 sm:py-6 shadow-xs">
                  <h3 className="mb-5 text-[15px] font-semibold text-[var(--text-default)]">
                    Chat behavior
                  </h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <div className="text-sm font-medium text-[var(--text-default)]">
                          Send message with Enter
                        </div>
                        <p className="text-xs text-[var(--text-muted)]">
                          Use Shift + Enter to add a new line.
                        </p>
                      </div>
                      <SettingsSwitch
                        checked={enterToSend}
                        onChange={setEnterToSend}
                        label="Send message with Enter"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-4 border-t border-[var(--border-default)] pt-4">
                      <div>
                        <div className="text-sm font-medium text-[var(--text-default)]">
                          Follow-up suggestions
                        </div>
                        <p className="text-xs text-[var(--text-muted)]">
                          Show contextual next-step prompts on new chats.
                        </p>
                      </div>
                      <SettingsSwitch
                        checked={followUpSuggestions}
                        onChange={setFollowUpSuggestions}
                        label="Follow-up suggestions"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-4 border-t border-[var(--border-default)] pt-4">
                      <div>
                        <div className="text-sm font-medium text-[var(--text-default)]">
                          Scheduled task chimes
                        </div>
                        <p className="text-xs text-[var(--text-muted)]">
                          Play a subtle sound when a scheduled task finishes.
                        </p>
                      </div>
                      <SettingsSwitch
                        checked={taskChimes}
                        onChange={setTaskChimes}
                        label="Scheduled task chimes"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ==================== TAB 3: VOICE DICTATION ==================== */}
            {activeTab === 'voice' && (
              <div className="flex flex-col gap-5 sm:gap-6">
                <div className="overflow-hidden rounded-lg border-[0.5px] border-[var(--border-default)] bg-[var(--bg-card)] px-4 py-5 sm:px-5 sm:py-6 shadow-xs">
                  <div className="mb-5">
                    <h3 className="text-[15px] font-semibold text-[var(--text-default)]">
                      Dictation
                    </h3>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      Speak directly into the chat composer using low-latency transcription.
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <div className="text-sm font-medium text-[var(--text-default)]">
                          Enable voice dictation
                        </div>
                        <p className="text-xs text-[var(--text-muted)]">
                          Show the microphone button inside the message composer.
                        </p>
                      </div>
                      <SettingsSwitch
                        checked={dictationEnabled}
                        onChange={setDictationEnabled}
                        label="Enable voice dictation"
                      />
                    </div>

                    <div className="flex flex-col gap-2 border-t border-[var(--border-default)] pt-4 md:flex-row md:items-center md:justify-between">
                      <div>
                        <div className="text-sm font-medium text-[var(--text-default)]">
                          Spoken language
                        </div>
                        <p className="text-xs text-[var(--text-muted)]">
                          Choose a primary language or let Soodoh detect it automatically.
                        </p>
                      </div>
                      <select
                        aria-label="Spoken language"
                        value={spokenLanguage}
                        onChange={(e) => setSpokenLanguage(e.target.value)}
                        className="h-9 w-full md:w-auto rounded-md border border-[var(--border-darker)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-default)] focus:outline-none"
                      >
                        <option>Auto-detect</option>
                        <option>English</option>
                        <option>French</option>
                        <option>German</option>
                        <option>Spanish</option>
                      </select>
                    </div>

                    <div className="flex items-center justify-between gap-4 border-t border-[var(--border-default)] pt-4">
                      <div>
                        <div className="text-sm font-medium text-[var(--text-default)]">
                          Smart punctuation
                        </div>
                        <p className="text-xs text-[var(--text-muted)]">
                          Automatically add periods, commas, and capitalization.
                        </p>
                      </div>
                      <SettingsSwitch
                        checked={autoPunctuation}
                        onChange={setAutoPunctuation}
                        label="Smart punctuation"
                      />
                    </div>

                    <div className="flex flex-col gap-2 border-t border-[var(--border-default)] pt-4 md:flex-row md:items-center md:justify-between">
                      <div>
                        <div className="text-sm font-medium text-[var(--text-default)]">
                          Dictation shortcut
                        </div>
                        <p className="text-xs text-[var(--text-muted)]">
                          Trigger voice dictation from anywhere in the composer.
                        </p>
                      </div>
                      <select
                        aria-label="Dictation shortcut"
                        value={pushToTalkKey}
                        onChange={(e) => setPushToTalkKey(e.target.value)}
                        className="h-9 w-full md:w-auto rounded-md border border-[var(--border-darker)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-default)] focus:outline-none"
                      >
                        <option>Hold Space</option>
                        <option>⌘ + Shift + V</option>
                        <option>Double-tap Fn</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="overflow-hidden rounded-lg border-[0.5px] border-[var(--border-default)] bg-[var(--bg-card)] px-4 py-5 sm:px-5 sm:py-6 shadow-xs">
                  <h3 className="mb-5 text-[15px] font-semibold text-[var(--text-default)]">
                    Audio input
                  </h3>
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <select
                      aria-label="Microphone device"
                      value={micDevice}
                      onChange={(e) => setMicDevice(e.target.value)}
                      className="h-9 w-full md:flex-1 md:max-w-sm rounded-md border border-[var(--border-darker)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-default)] focus:outline-none"
                    >
                      <option>Default — Built-in Microphone</option>
                      <option>Studio USB Condenser Mic</option>
                      <option>Bluetooth Headset Hands-Free</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => setTestingMic((v) => !v)}
                      className={`inline-flex h-9 w-full sm:w-auto items-center justify-center gap-2 rounded-md px-3 text-sm font-medium transition-colors cursor-pointer ${
                        testingMic
                          ? 'bg-[#fa500f] text-white'
                          : 'bg-[var(--state-soft)] text-[var(--text-default)] hover:bg-[var(--state-soft-hover)]'
                      }`}
                    >
                      <Mic className="size-3.5" />
                      {testingMic ? 'Listening... (Stop)' : 'Test microphone'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ==================== TAB 4: NOTIFICATIONS ==================== */}
            {activeTab === 'notifications' && (
              <div className="flex min-w-0 flex-col gap-5 sm:gap-6">
                <div className="overflow-hidden rounded-lg border-[0.5px] border-[var(--border-default)] bg-[var(--bg-card)] px-4 py-5 sm:px-5 sm:py-6 shadow-xs">
                  <div className="mb-5">
                    <h3 className="text-[15px] font-semibold text-[var(--text-default)]">
                      Workspace alerts
                    </h3>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      Choose when soodoh notifies you about completed tasks and updates.
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-[var(--text-default)]">
                          Desktop &amp; mobile push alerts
                        </div>
                        <p className="text-xs text-[var(--text-muted)]">
                          Notify when long research or code sessions finish running.
                        </p>
                      </div>
                      <SettingsSwitch
                        checked={desktopAlerts}
                        onChange={setDesktopAlerts}
                        label="Desktop and mobile push alerts"
                      />
                    </div>

                    <div className="flex items-center justify-between gap-4 border-t border-[var(--border-default)] pt-4">
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-[var(--text-default)]">
                          Scheduled task briefings
                        </div>
                        <p className="text-xs text-[var(--text-muted)]">
                          Alert immediately when recurring automations post a new brief.
                        </p>
                      </div>
                      <SettingsSwitch
                        checked={scheduledAlerts}
                        onChange={setScheduledAlerts}
                        label="Scheduled task briefings"
                      />
                    </div>

                    <div className="flex flex-col gap-2 border-t border-[var(--border-default)] pt-4 md:flex-row md:items-center md:justify-between">
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-[var(--text-default)]">
                          Quiet hours
                        </div>
                        <p className="text-xs text-[var(--text-muted)]">
                          Pause non-urgent notifications during focus or overnight windows.
                        </p>
                      </div>
                      <select
                        aria-label="Quiet hours"
                        value={quietHours}
                        onChange={(e) => setQuietHours(e.target.value)}
                        className="h-9 w-full md:w-auto rounded-md border border-[var(--border-darker)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-default)] focus:outline-none"
                      >
                        <option>Off</option>
                        <option>10:00 PM – 8:00 AM</option>
                        <option>Weekends only</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="overflow-hidden rounded-lg border-[0.5px] border-[var(--border-default)] bg-[var(--bg-card)] px-4 py-5 sm:px-5 sm:py-6 shadow-xs">
                  <h3 className="mb-5 text-[15px] font-semibold text-[var(--text-default)]">
                    Email digests
                  </h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-[var(--text-default)]">
                          Weekly workspace summary
                        </div>
                        <p className="text-xs text-[var(--text-muted)]">
                          Receive a Monday digest of active projects and library updates.
                        </p>
                      </div>
                      <SettingsSwitch
                        checked={weeklyDigest}
                        onChange={setWeeklyDigest}
                        label="Weekly workspace summary"
                      />
                    </div>

                    <div className="flex items-center justify-between gap-4 border-t border-[var(--border-default)] pt-4">
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-[var(--text-default)]">
                          Security &amp; new sign-in alerts
                        </div>
                        <p className="text-xs text-[var(--text-muted)]">
                          Send an email whenever a new device signs into your account.
                        </p>
                      </div>
                      <SettingsSwitch
                        checked={securityEmails}
                        onChange={setSecurityEmails}
                        label="Security and new sign-in alerts"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ==================== TAB 5: SECURITY & ACCESS ==================== */}
            {activeTab === 'security' && (
              <div className="flex min-w-0 flex-col gap-5 sm:gap-6">
                <div className="overflow-hidden rounded-lg border-[0.5px] border-[var(--border-default)] bg-[var(--bg-card)] px-4 py-5 sm:px-5 sm:py-6 shadow-xs">
                  <div className="mb-5 flex items-center justify-between">
                    <h3 className="text-[15px] font-semibold text-[var(--text-default)]">
                      Authentication
                    </h3>
                    {passwordSaved && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                        <Check className="size-3.5" />
                        Password updated
                      </span>
                    )}
                  </div>

                  <div className="space-y-4">
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                      <div>
                        <div className="text-sm font-medium text-[var(--text-default)]">
                          Password
                        </div>
                        <p className="text-xs text-[var(--text-muted)]">
                          Last changed 42 days ago.
                        </p>
                      </div>
                      <TactileButton
                        variant="soft"
                        size="md"
                        onClick={() => {
                          setChangingPassword((v) => !v);
                          setPasswordError(null);
                          setNewPassword('');
                        }}
                        className="w-full sm:w-auto"
                      >
                        {changingPassword ? 'Cancel' : 'Change password'}
                      </TactileButton>
                    </div>

                    {changingPassword && (
                      <form
                        noValidate
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (newPassword.trim().length < 8) {
                            setPasswordError('Password must be at least 8 characters.');
                            return;
                          }
                          setPasswordError(null);
                          setNewPassword('');
                          setChangingPassword(false);
                          setPasswordSaved(true);
                          window.setTimeout(() => setPasswordSaved(false), 2000);
                        }}
                        className="space-y-2 rounded-lg border border-[var(--border-default)] bg-[var(--bg-subtle)] p-3"
                      >
                        <div className="flex flex-col sm:flex-row gap-2.5">
                          <input
                            type="password"
                            value={newPassword}
                            onChange={(e) => {
                              setNewPassword(e.target.value);
                              setPasswordError(null);
                            }}
                            placeholder="New password (min. 8 characters)"
                            aria-label="New password"
                            className="h-9 flex-1 rounded-md border border-[var(--border-darker)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-default)] focus:outline-none"
                          />
                          <TactileButton
                            type="submit"
                            variant="primary"
                            size="md"
                          >
                            Save password
                          </TactileButton>
                        </div>
                        {passwordError && (
                          <p role="alert" className="text-xs text-[#dc2626] dark:text-[#f87171]">
                            {passwordError}
                          </p>
                        )}
                      </form>
                    )}

                    <div className="flex items-center justify-between gap-4 border-t border-[var(--border-default)] pt-4">
                      <div>
                        <div className="text-sm font-medium text-[var(--text-default)]">
                          Two-factor authentication (2FA)
                        </div>
                        <p className="text-xs text-[var(--text-muted)]">
                          Require a verification code from your authenticator app at sign-in.
                        </p>
                      </div>
                      <SettingsSwitch
                        checked={twoFactor}
                        onChange={setTwoFactor}
                        label="Two-factor authentication"
                      />
                    </div>

                    <div className="flex flex-col gap-3 border-t border-[var(--border-default)] pt-4 md:flex-row md:items-center md:justify-between">
                      <div>
                        <div className="text-sm font-medium text-[var(--text-default)]">
                          Passkeys
                        </div>
                        <p className="text-xs text-[var(--text-muted)]">
                          {passkeys.join(' · ')}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setPasskeys((prev) => [
                            ...prev,
                            `Hardware Key #${prev.length + 1}`,
                          ])
                        }
                        className="inline-flex h-9 w-full sm:w-auto items-center justify-center gap-1.5 rounded-md bg-[var(--state-soft)] px-3 text-sm font-medium text-[var(--text-default)] hover:bg-[var(--state-soft-hover)] cursor-pointer"
                      >
                        <KeyRound className="size-3.5" />
                        Add passkey
                      </button>
                    </div>
                  </div>
                </div>

                {/* Active Sessions Card */}
                <div className="overflow-hidden rounded-lg border-[0.5px] border-[var(--border-default)] bg-[var(--bg-card)] px-4 py-5 sm:px-5 sm:py-6 shadow-xs">
                  <div className="mb-5 flex items-center justify-between gap-2">
                    <div>
                      <h3 className="text-[15px] font-semibold text-[var(--text-default)]">
                        Active sessions
                      </h3>
                      <p className="mt-1 text-xs text-[var(--text-muted)]">
                        Devices signed in to {activeOrganization} ({activeWorkspace}).
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {sessions.map((s) => (
                      <div
                        key={s.id}
                        className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3.5 py-2.5"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {s.current ? (
                            <Laptop className="size-4 shrink-0 text-[var(--text-subtle)]" />
                          ) : (
                            <Smartphone className="size-4 shrink-0 text-[var(--text-subtle)]" />
                          )}
                          <div className="min-w-0">
                            <div className="truncate text-sm font-medium text-[var(--text-default)]">
                              {s.device}
                            </div>
                            <div className="truncate text-xs text-[var(--text-muted)]">
                              {s.location}
                            </div>
                          </div>
                        </div>
                        {s.current ? (
                          <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                            Active
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              setSessions((prev) => prev.filter((item) => item.id !== s.id))
                            }
                            className="h-8 rounded-md bg-[var(--state-soft)] px-2.5 text-xs font-medium text-[var(--text-default)] hover:bg-[var(--state-soft-hover)] cursor-pointer"
                          >
                            Revoke
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ==================== TAB 5: PRIVACY ==================== */}
            {activeTab === 'privacy' && (
              <div className="flex flex-col gap-5 sm:gap-6">
                <div className="overflow-hidden rounded-lg border-[0.5px] border-[var(--border-default)] bg-[var(--bg-card)] px-4 py-5 sm:px-5 sm:py-6 shadow-xs">
                  <div className="mb-5">
                    <h3 className="text-[15px] font-semibold text-[var(--text-default)]">
                      Model training &amp; data usage
                    </h3>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      Control how your prompts, code snippets, and voice audio are handled.
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <div className="text-sm font-medium text-[var(--text-default)]">
                          Opt out of model training
                        </div>
                        <p className="text-xs text-[var(--text-muted)]">
                          Exclude your chats and uploaded files from future Soodoh model training.
                        </p>
                      </div>
                      <SettingsSwitch
                        checked={optOutTraining}
                        onChange={setOptOutTraining}
                        label="Opt out of model training"
                      />
                    </div>

                    <div className="flex items-center justify-between gap-4 border-t border-[var(--border-default)] pt-4">
                      <div>
                        <div className="text-sm font-medium text-[var(--text-default)]">
                          Improve voice recognition
                        </div>
                        <p className="text-xs text-[var(--text-muted)]">
                          Allow anonymized dictation transcripts to improve speech accuracy.
                        </p>
                      </div>
                      <SettingsSwitch
                        checked={improveVoice}
                        onChange={setImproveVoice}
                        label="Improve voice recognition"
                      />
                    </div>

                    <div className="flex items-center justify-between gap-4 border-t border-[var(--border-default)] pt-4">
                      <div>
                        <div className="text-sm font-medium text-[var(--text-default)]">
                          Start new chats in Temporary mode
                        </div>
                        <p className="text-xs text-[var(--text-muted)]">
                          Temporary conversations are never saved to your sidebar history.
                        </p>
                      </div>
                      <SettingsSwitch
                        checked={defaultTempChat}
                        onChange={setDefaultTempChat}
                        label="Start new chats in Temporary mode"
                      />
                    </div>
                  </div>
                </div>

                <div className="overflow-hidden rounded-lg border-[0.5px] border-[var(--border-default)] bg-[var(--bg-card)] px-4 py-5 sm:px-5 sm:py-6 shadow-xs">
                  <h3 className="mb-5 text-[15px] font-semibold text-[var(--text-default)]">
                    Chat history &amp; memories
                  </h3>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <div className="text-sm font-medium text-[var(--text-default)]">
                          Workspace memories
                        </div>
                        <p className="text-xs text-[var(--text-muted)]">
                          Remember helpful preferences and recurring context across sessions.
                        </p>
                      </div>
                      <SettingsSwitch
                        checked={memoriesEnabled}
                        onChange={setMemoriesEnabled}
                        label="Workspace memories"
                      />
                    </div>

                    <div className="flex flex-col gap-3 border-t border-[var(--border-default)] pt-4 md:flex-row md:items-center md:justify-between">
                      <div>
                        <div className="text-sm font-medium text-[var(--text-default)]">
                          Clear all chat history
                        </div>
                        <p className="text-xs text-[var(--text-muted)]">
                          Remove all conversations stored in your local workspace.
                        </p>
                      </div>
                      {chatsCleared ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                          <Check className="size-3.5" />
                          History cleared
                        </span>
                      ) : confirmClearChats ? (
                        <div className="flex items-center gap-2">
                          <TactileButton
                            variant="soft"
                            size="sm"
                            onClick={() => setConfirmClearChats(false)}
                          >
                            Cancel
                          </TactileButton>
                          <TactileButton
                            variant="danger"
                            size="sm"
                            onClick={() => {
                              onClearAllChats();
                              setConfirmClearChats(false);
                              setChatsCleared(true);
                              window.setTimeout(() => setChatsCleared(false), 2500);
                            }}
                          >
                            Confirm clear
                          </TactileButton>
                        </div>
                      ) : (
                        <TactileButton
                          variant="danger"
                          size="md"
                          onClick={() => setConfirmClearChats(true)}
                          className="w-full sm:w-auto"
                        >
                          Clear history
                        </TactileButton>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
            </motion.div>
          </div>
        </div>
      </motion.div>
    </motion.div>
    )}
    </AnimatePresence>
  );
}
