import React, { useState } from 'react';
import {
  Building2,
  Check,
  ChevronRight,
  CircleHelp,
  ExternalLink,
  Gauge,
  Hash,
  Laptop,
  Lock,
  LogOut,
  Moon,
  Settings,
  Sun,
} from 'lucide-react';
import type { SettingsTabId, UserProfile } from './SettingsDialog';
import { getInitials } from './SettingsDialog';

export type ThemePreference = 'light' | 'dark' | 'system';

export interface ExploreRouteLink {
  id: string;
  label: string;
  href: string;
  onSelect: () => void;
}

interface AccountMenuProps {
  open: boolean;
  onClose: () => void;
  profile: UserProfile;
  activeOrganization: string;
  onSelectOrganization: (org: string) => void;
  activeWorkspace: string;
  onSelectWorkspace: (ws: string) => void;
  theme: ThemePreference;
  onThemeChange: (theme: ThemePreference) => void;
  onOpenSettings: (tab: SettingsTabId) => void;
  onLogOut: () => void;
  exploreLinks?: ExploreRouteLink[];
}

const ORGANIZATIONS = ['Yashraj Mangnale', 'Soodoh Studio Org'];
const WORKSPACES = ['Default Workspace', 'Engineering Team', 'Research Lab'];

type SubmenuId = 'organization' | 'workspace' | 'limits' | 'support' | 'explore' | null;

export function AccountMenu({
  open,
  onClose,
  profile,
  activeOrganization,
  onSelectOrganization,
  activeWorkspace,
  onSelectWorkspace,
  theme,
  onThemeChange,
  onOpenSettings,
  onLogOut,
  exploreLinks,
}: AccountMenuProps) {
  const [activeSubmenu, setActiveSubmenu] = useState<SubmenuId>(null);

  if (!open) return null;

  const fullName = `${profile.firstName} ${profile.lastName}`.trim() || 'Yashraj Mangnale';
  const initials = getInitials(profile.firstName, profile.lastName);

  const toggleSubmenu = (id: SubmenuId) => {
    setActiveSubmenu((prev) => (prev === id ? null : id));
  };

  return (
    <div
      role="menu"
      aria-orientation="vertical"
      aria-label="Account menu"
      onMouseLeave={() => {
        if (typeof window !== 'undefined' && window.innerWidth >= 768) {
          setActiveSubmenu(null);
        }
      }}
      className="animate-soodoh-fade absolute bottom-[calc(100%+8px)] left-0 z-50 flex w-[16rem] max-w-[calc(100vw-24px)] max-h-[calc(100dvh-148px)] md:max-h-none overflow-y-auto md:overflow-visible soodoh-scrollbar min-w-0 flex-col gap-1 rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)] p-2 text-[var(--text-default)] shadow-[0_6px_24px_-4px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] dark:shadow-[0_10px_30px_-4px_rgba(0,0,0,0.5)]"
    >
      {/* Profile Header */}
      <div className="mb-1 p-1.5">
        <div className="flex w-full min-w-0 flex-row items-center justify-start gap-x-3.5">
          <div className="flex size-8 shrink-0 aspect-square items-center justify-center rounded-lg bg-[var(--secondary-200)] text-xs font-semibold text-[var(--text-subtle)] dark:text-[#b4b4b8]">
            {initials}
          </div>
          <div className="grid flex-1 min-w-0 content-center text-left align-middle text-sm leading-tight">
            <span className="block truncate font-medium text-[var(--text-default)]">
              {fullName}
            </span>
            <span className="mt-0.5 block truncate text-xs text-[var(--text-muted)]">
              {profile.email}
            </span>
          </div>
        </div>
      </div>

      {/* Organization (with Submenu) */}
      <div
        className="relative"
        onMouseEnter={() => {
          if (typeof window !== 'undefined' && window.innerWidth >= 768) {
            setActiveSubmenu('organization');
          }
        }}
      >
        <button
          type="button"
          role="menuitem"
          aria-haspopup="menu"
          aria-expanded={activeSubmenu === 'organization'}
          onClick={() => toggleSubmenu('organization')}
          className={`flex min-h-9 w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm font-normal text-[var(--text-default)] outline-hidden select-none transition-colors cursor-pointer ${
            activeSubmenu === 'organization'
              ? 'bg-[var(--bg-subtle)]'
              : 'hover:bg-[var(--bg-subtle)]'
          }`}
        >
          <Building2 className="size-4 shrink-0 text-[var(--text-default)] stroke-[1.65]" />
          <span className="shrink-0">Organization</span>
          <span className="ms-auto truncate text-sm font-normal text-[var(--text-subtle)]">
            {activeOrganization}
          </span>
          <ChevronRight
            className={`ms-0.5 size-3.5 shrink-0 text-[var(--text-subtle)] transition-transform md:rotate-0 ${
              activeSubmenu === 'organization' ? 'rotate-90' : ''
            }`}
          />
        </button>

        {activeSubmenu === 'organization' && (
          <div
            role="menu"
            aria-label="Organizations"
            className="animate-soodoh-fade mt-1 w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-subtle)] p-1.5 md:mt-0 md:absolute md:left-full md:top-0 md:z-50 md:ms-1.5 md:w-52 md:rounded-xl md:bg-[var(--bg-card)] md:shadow-lg md:before:absolute md:before:-left-2 md:before:inset-y-0 md:before:w-2 md:before:content-['']"
          >
            <div className="px-2 py-1 text-[11px] font-medium text-[var(--text-muted)]">
              Organizations
            </div>
            {ORGANIZATIONS.map((org) => (
              <button
                key={org}
                type="button"
                role="menuitemradio"
                aria-checked={activeOrganization === org}
                onClick={() => {
                  onSelectOrganization(org);
                  setActiveSubmenu(null);
                  onClose();
                }}
                className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-sm text-[var(--text-default)] hover:bg-[var(--bg-subtle)] cursor-pointer"
              >
                <span className="truncate">{org}</span>
                {activeOrganization === org && (
                  <Check className="size-3.5 shrink-0 text-[#fa500f]" />
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Workspace (with Submenu) */}
      <div
        className="relative"
        onMouseEnter={() => {
          if (typeof window !== 'undefined' && window.innerWidth >= 768) {
            setActiveSubmenu('workspace');
          }
        }}
      >
        <button
          type="button"
          role="menuitem"
          aria-haspopup="menu"
          aria-expanded={activeSubmenu === 'workspace'}
          onClick={() => toggleSubmenu('workspace')}
          className={`flex min-h-9 w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm font-normal text-[var(--text-default)] outline-hidden select-none transition-colors cursor-pointer ${
            activeSubmenu === 'workspace'
              ? 'bg-[var(--bg-subtle)]'
              : 'hover:bg-[var(--bg-subtle)]'
          }`}
        >
          <Hash className="size-4 shrink-0 text-[var(--text-default)] stroke-[1.7]" />
          <span className="shrink-0">Workspace</span>
          <span className="ms-auto truncate text-sm font-normal text-[var(--text-subtle)]">
            {activeWorkspace}
          </span>
          <ChevronRight
            className={`ms-0.5 size-3.5 shrink-0 text-[var(--text-subtle)] transition-transform md:rotate-0 ${
              activeSubmenu === 'workspace' ? 'rotate-90' : ''
            }`}
          />
        </button>

        {activeSubmenu === 'workspace' && (
          <div
            role="menu"
            aria-label="Workspaces"
            className="animate-soodoh-fade mt-1 w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-subtle)] p-1.5 md:mt-0 md:absolute md:left-full md:top-0 md:z-50 md:ms-1.5 md:w-52 md:rounded-xl md:bg-[var(--bg-card)] md:shadow-lg md:before:absolute md:before:-left-2 md:before:inset-y-0 md:before:w-2 md:before:content-['']"
          >
            <div className="px-2 py-1 text-[11px] font-medium text-[var(--text-muted)]">
              Workspaces
            </div>
            {WORKSPACES.map((ws) => (
              <button
                key={ws}
                type="button"
                role="menuitemradio"
                aria-checked={activeWorkspace === ws}
                onClick={() => {
                  onSelectWorkspace(ws);
                  setActiveSubmenu(null);
                  onClose();
                }}
                className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-sm text-[var(--text-default)] hover:bg-[var(--bg-subtle)] cursor-pointer"
              >
                <span className="truncate">{ws}</span>
                {activeWorkspace === ws && (
                  <Check className="size-3.5 shrink-0 text-[#fa500f]" />
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Separator 1 */}
      <div
        role="separator"
        aria-orientation="horizontal"
        className="mx-0 my-1 h-px bg-[var(--border-default)]"
      />

      {/* Settings */}
      <button
        type="button"
        role="menuitem"
        onMouseEnter={() => setActiveSubmenu(null)}
        onClick={() => {
          onOpenSettings('profile');
          onClose();
        }}
        className="flex min-h-9 w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm font-normal text-[var(--text-default)] whitespace-nowrap transition-colors hover:bg-[var(--bg-subtle)] focus-visible:bg-[var(--bg-subtle)] focus-visible:outline-none cursor-pointer"
      >
        <Settings className="size-4 shrink-0 text-[var(--text-default)] stroke-[1.65]" />
        <span>Settings</span>
      </button>

      {/* Security & Access */}
      <button
        type="button"
        role="menuitem"
        onMouseEnter={() => setActiveSubmenu(null)}
        onClick={() => {
          onOpenSettings('security');
          onClose();
        }}
        className="flex min-h-9 w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm font-normal text-[var(--text-default)] whitespace-nowrap transition-colors hover:bg-[var(--bg-subtle)] focus-visible:bg-[var(--bg-subtle)] focus-visible:outline-none cursor-pointer"
      >
        <Lock className="size-4 shrink-0 text-[var(--text-default)] stroke-[1.65]" />
        <span>Security &amp; Access</span>
      </button>

      {/* Limits (with Submenu) */}
      <div
        className="relative"
        onMouseEnter={() => {
          if (typeof window !== 'undefined' && window.innerWidth >= 768) {
            setActiveSubmenu('limits');
          }
        }}
      >
        <button
          type="button"
          role="menuitem"
          aria-haspopup="menu"
          aria-expanded={activeSubmenu === 'limits'}
          onClick={() => toggleSubmenu('limits')}
          className={`flex min-h-9 w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm font-normal text-[var(--text-default)] outline-hidden select-none transition-colors cursor-pointer ${
            activeSubmenu === 'limits'
              ? 'bg-[var(--bg-subtle)]'
              : 'hover:bg-[var(--bg-subtle)]'
          }`}
        >
          <Gauge className="size-4 shrink-0 text-[var(--text-subtle)] stroke-[1.65]" />
          <span>Limits</span>
          <ChevronRight
            className={`ms-auto size-3.5 shrink-0 text-[var(--text-subtle)] transition-transform md:rotate-0 ${
              activeSubmenu === 'limits' ? 'rotate-90' : ''
            }`}
          />
        </button>

        {activeSubmenu === 'limits' && (
          <div
            role="menu"
            aria-label="Usage limits"
            className="animate-soodoh-fade mt-1 w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-subtle)] p-2.5 md:mt-0 md:absolute md:left-full md:top-0 md:z-50 md:ms-1.5 md:w-60 md:rounded-xl md:bg-[var(--bg-card)] md:p-3 md:shadow-lg md:before:absolute md:before:-left-2 md:before:inset-y-0 md:before:w-2 md:before:content-['']"
          >
            <div className="text-xs font-medium text-[var(--text-default)]">
              Free Plan · Daily Limits
            </div>
            <div className="mt-2.5 space-y-2.5">
              <div>
                <div className="flex justify-between text-xs text-[var(--text-subtle)]">
                  <span>Fast messages</span>
                  <span className="font-mono tabular-nums">12 / 50</span>
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-sidebar-subtle)]">
                  <div className="h-full w-[24%] rounded-full bg-[#fa500f]" />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs text-[var(--text-subtle)]">
                  <span>Web &amp; file analysis</span>
                  <span className="font-mono tabular-nums">3 / 15</span>
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-sidebar-subtle)]">
                  <div className="h-full w-[20%] rounded-full bg-[#fa500f]" />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Support (with Submenu) */}
      <div
        className="relative"
        onMouseEnter={() => {
          if (typeof window !== 'undefined' && window.innerWidth >= 768) {
            setActiveSubmenu('support');
          }
        }}
      >
        <button
          type="button"
          role="menuitem"
          aria-haspopup="menu"
          aria-expanded={activeSubmenu === 'support'}
          onClick={() => toggleSubmenu('support')}
          className={`flex min-h-9 w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm font-normal text-[var(--text-default)] outline-hidden select-none transition-colors cursor-pointer ${
            activeSubmenu === 'support'
              ? 'bg-[var(--bg-subtle)]'
              : 'hover:bg-[var(--bg-subtle)]'
          }`}
        >
          <CircleHelp className="size-4 shrink-0 text-[var(--text-default)] stroke-[1.65]" />
          <span>Support</span>
          <ChevronRight
            className={`ms-auto size-3.5 shrink-0 text-[var(--text-subtle)] transition-transform md:rotate-0 ${
              activeSubmenu === 'support' ? 'rotate-90' : ''
            }`}
          />
        </button>

        {activeSubmenu === 'support' && (
          <div
            role="menu"
            aria-label="Support links"
            className="animate-soodoh-fade mt-1 w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-subtle)] p-1.5 md:mt-0 md:absolute md:left-full md:top-0 md:z-50 md:ms-1.5 md:w-48 md:rounded-xl md:bg-[var(--bg-card)] md:shadow-lg md:before:absolute md:before:-left-2 md:before:inset-y-0 md:before:w-2 md:before:content-['']"
          >
            <a
              href="https://help.soodoh.ai"
              target="_blank"
              rel="noopener noreferrer"
              role="menuitem"
              onClick={onClose}
              className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-sm text-[var(--text-default)] hover:bg-[var(--bg-subtle)]"
            >
              <span>Help Center</span>
              <ExternalLink className="size-3.5 text-[var(--text-muted)]" />
            </a>
            <a
              href="https://status.soodoh.ai"
              target="_blank"
              rel="noopener noreferrer"
              role="menuitem"
              onClick={onClose}
              className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-sm text-[var(--text-default)] hover:bg-[var(--bg-subtle)]"
            >
              <span>System Status</span>
              <ExternalLink className="size-3.5 text-[var(--text-muted)]" />
            </a>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onOpenSettings('preferences');
                onClose();
              }}
              className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-sm text-[var(--text-default)] hover:bg-[var(--bg-subtle)] cursor-pointer"
            >
              <span>Shortcuts (⌘K)</span>
            </button>
          </div>
        )}
      </div>

      {/* Log out */}
      <button
        type="button"
        role="menuitem"
        onMouseEnter={() => setActiveSubmenu(null)}
        onClick={() => {
          onLogOut();
          onClose();
        }}
        className="flex min-h-9 w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm font-normal text-[var(--text-default)] whitespace-nowrap transition-colors hover:bg-[var(--bg-subtle)] focus-visible:bg-[var(--bg-subtle)] focus-visible:outline-none cursor-pointer"
      >
        <LogOut className="size-4 shrink-0 text-[var(--text-default)] stroke-[1.65]" />
        <span>Log out</span>
      </button>

      {/* Separator 2 */}
      <div
        role="separator"
        aria-orientation="horizontal"
        className="mx-0 my-1 h-px bg-[var(--border-default)]"
      />

      {/* Theme Selector Row: Light / Dark / System */}
      <div
        className="flex items-center gap-2.5 px-1 py-1 text-[var(--text-subtle)]"
        onMouseEnter={() => setActiveSubmenu(null)}
      >
        <button
          type="button"
          role="menuitemradio"
          aria-label="Light"
          aria-checked={theme === 'light'}
          onClick={() => onThemeChange('light')}
          className={`flex size-8 items-center justify-center rounded-lg border p-1 transition-colors cursor-pointer ${
            theme === 'light'
              ? 'border-[var(--border-darker)] bg-[var(--bg-sidebar-subtle)] text-[var(--text-default)]'
              : 'border-transparent hover:bg-[var(--bg-subtle)] hover:text-[var(--text-default)]'
          }`}
        >
          <Sun className="size-4 stroke-[1.65]" />
        </button>

        <button
          type="button"
          role="menuitemradio"
          aria-label="Dark"
          aria-checked={theme === 'dark'}
          onClick={() => onThemeChange('dark')}
          className={`flex size-8 items-center justify-center rounded-lg border p-1 transition-colors cursor-pointer ${
            theme === 'dark'
              ? 'border-[var(--border-darker)] bg-[var(--bg-sidebar-subtle)] text-[var(--text-default)]'
              : 'border-transparent hover:bg-[var(--bg-subtle)] hover:text-[var(--text-default)]'
          }`}
        >
          <Moon className="size-4 stroke-[1.65]" />
        </button>

        <button
          type="button"
          role="menuitemradio"
          aria-label="System"
          aria-checked={theme === 'system'}
          onClick={() => onThemeChange('system')}
          className={`flex size-8 items-center justify-center rounded-lg border p-1 transition-colors cursor-pointer ${
            theme === 'system'
              ? 'border-[var(--border-darker)] bg-[var(--bg-sidebar-subtle)] text-[var(--text-default)]'
              : 'border-transparent hover:bg-[var(--bg-subtle)] hover:text-[var(--text-default)]'
          }`}
        >
          <Laptop className="size-4 stroke-[1.65]" />
        </button>
      </div>

      {exploreLinks && exploreLinks.length > 0 && (
        <div
          className="relative"
          onMouseEnter={() => {
            if (typeof window !== 'undefined' && window.innerWidth >= 768) {
              setActiveSubmenu('explore');
            }
          }}
        >
          <button
            type="button"
            role="menuitem"
            aria-haspopup="menu"
            aria-expanded={activeSubmenu === 'explore'}
            onClick={() => toggleSubmenu('explore')}
            className={`flex min-h-8 w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs font-medium text-[var(--text-subtle)] transition-colors cursor-pointer ${
              activeSubmenu === 'explore'
                ? 'bg-[var(--bg-subtle)] text-[var(--text-default)]'
                : 'hover:bg-[var(--bg-subtle)] hover:text-[var(--text-default)]'
            }`}
          >
            <span>Showcase Routes</span>
            <ChevronRight
              className={`ms-auto size-3.5 shrink-0 transition-transform md:rotate-0 ${
                activeSubmenu === 'explore' ? 'rotate-90' : ''
              }`}
            />
          </button>

          {activeSubmenu === 'explore' && (
            <div
              role="menu"
              aria-label="Showcase routes"
              className="animate-soodoh-fade mt-1 w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-subtle)] p-1.5 md:mt-0 md:absolute md:left-full md:bottom-0 md:z-50 md:ms-1.5 md:w-52 md:rounded-xl md:bg-[var(--bg-card)] md:shadow-lg md:before:absolute md:before:-left-2 md:before:inset-y-0 md:before:w-2 md:before:content-['']"
            >
              {exploreLinks.map((lnk) => (
                <a
                  key={lnk.id}
                  href={lnk.href}
                  role="menuitem"
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveSubmenu(null);
                    onClose();
                    lnk.onSelect();
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-medium text-[var(--text-default)] hover:bg-[var(--bg-subtle)]"
                >
                  <span>{lnk.label}</span>
                  <span className="font-mono text-[10.5px] text-[var(--text-muted)]">{lnk.href}</span>
                </a>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Footer Legal Info */}
      <p className="mt-1 px-1 text-xs text-[var(--text-muted)]">Soodoh ©2026</p>
      <p className="mt-1 px-1 pb-0.5 text-xs text-[var(--text-muted)]">
        <a
          rel="noopener noreferrer"
          href="https://legal.soodoh.ai/terms"
          target="_blank"
          className="hover:text-[var(--text-default)] transition-colors"
        >
          Terms
        </a>
        <span aria-hidden="true" className="mx-1">
          ·
        </span>
        <a
          rel="noopener noreferrer"
          href="https://legal.soodoh.ai/terms/privacy-policy"
          target="_blank"
          className="hover:text-[var(--text-default)] transition-colors"
        >
          Privacy policy
        </a>
      </p>
    </div>
  );
}
