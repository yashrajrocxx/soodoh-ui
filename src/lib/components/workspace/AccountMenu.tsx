import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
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
} from '../PixelIcons';
import { APPLE_SHEET_EASE, CHECK_POP_MOTION } from '../../data/motionTokens';
import type { SettingsTabId, UserProfile } from './SettingsDialog';
import { getInitials } from '../../data/workspaceData';
import { getTactileButtonClassName } from '../ui/TactileButton';
import {
  DropdownMenu,
  DropdownMenuDivider,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuLink,
  DropdownMenuSubHeader,
} from '../ui/DropdownMenu';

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

const ORGANIZATIONS = ['Soodoh User', 'Soodoh Studio Org'];
const WORKSPACES = ['Default Workspace', 'Engineering Team', 'Research Lab'];

type SubmenuId = 'organization' | 'workspace' | 'limits' | 'support' | null;

const SUBMENU_TITLES: Record<Exclude<SubmenuId, null>, string> = {
  organization: 'Organizations',
  workspace: 'Workspaces',
  limits: 'Usage limits',
  support: 'Support',
};

const DRILL_MOTION = {
  initial: { opacity: 0, x: 14 },
  animate: { opacity: 1, x: 0, transition: { duration: 0.12, ease: APPLE_SHEET_EASE } },
  exit: {
    opacity: 0,
    x: 14,
    position: 'absolute' as const,
    top: 0,
    left: 0,
    right: 0,
    pointerEvents: 'none' as const,
    transition: { duration: 0.09, ease: APPLE_SHEET_EASE },
  },
};

const ROOT_DRILL_MOTION = {
  initial: { opacity: 0, x: -14 },
  animate: { opacity: 1, x: 0, transition: { duration: 0.12, ease: APPLE_SHEET_EASE } },
  exit: {
    opacity: 0,
    x: -14,
    position: 'absolute' as const,
    top: 0,
    left: 0,
    right: 0,
    pointerEvents: 'none' as const,
    transition: { duration: 0.09, ease: APPLE_SHEET_EASE },
  },
};

function useIsDesktop(): boolean {
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 768px)').matches : true
  );

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const mql = window.matchMedia('(min-width: 768px)');
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mql.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  return isDesktop;
}

export const AccountMenu = React.memo(function AccountMenu({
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
  const isDesktop = useIsDesktop();

  useEffect(() => {
    if (!open) setActiveSubmenu(null);
  }, [open]);

  const fullName = `${profile.firstName} ${profile.lastName}`.trim() || 'Soodoh User';
  const initials = getInitials(profile.firstName, profile.lastName);

  const toggleSubmenu = (id: Exclude<SubmenuId, null>) => {
    setActiveSubmenu((prev) => (prev === id ? null : id));
  };

  const renderSubmenuContent = (id: Exclude<SubmenuId, null>, showDesktopLabel: boolean) => {
    switch (id) {
      case 'organization':
        return (
          <>
            {showDesktopLabel && <DropdownMenuLabel>Organizations</DropdownMenuLabel>}
            {ORGANIZATIONS.map((org) => {
              const selected = activeOrganization === org;
              return (
                <DropdownMenuItem
                  key={org}
                  role="menuitemradio"
                  aria-checked={selected}
                  active={selected}
                  label={org}
                  onClick={() => {
                    onSelectOrganization(org);
                    setActiveSubmenu(null);
                    onClose();
                  }}
                  trailing={
                    selected ? (
                      <motion.span {...CHECK_POP_MOTION} className="inline-flex shrink-0">
                        <Check className="size-3.5 text-[#fa500f]" />
                      </motion.span>
                    ) : null
                  }
                />
              );
            })}
          </>
        );

      case 'workspace':
        return (
          <>
            {showDesktopLabel && <DropdownMenuLabel>Workspaces</DropdownMenuLabel>}
            {WORKSPACES.map((ws) => {
              const selected = activeWorkspace === ws;
              return (
                <DropdownMenuItem
                  key={ws}
                  role="menuitemradio"
                  aria-checked={selected}
                  active={selected}
                  label={ws}
                  onClick={() => {
                    onSelectWorkspace(ws);
                    setActiveSubmenu(null);
                    onClose();
                  }}
                  trailing={
                    selected ? (
                      <motion.span {...CHECK_POP_MOTION} className="inline-flex shrink-0">
                        <Check className="size-3.5 text-[#fa500f]" />
                      </motion.span>
                    ) : null
                  }
                />
              );
            })}
          </>
        );

      case 'limits':
        return (
          <div className="shrink-0 px-2.5 py-1.5">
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
        );

      case 'support':
        return (
          <>
            {showDesktopLabel && <DropdownMenuLabel>Support</DropdownMenuLabel>}
            <DropdownMenuLink
              href="https://soodoh.ai/help"
              label="Help Center"
              onClick={onClose}
              trailing={<ExternalLink className="size-3.5 text-[var(--text-muted)]" />}
            />
            <DropdownMenuLink
              href="https://status.soodoh.ai"
              label="System Status"
              onClick={onClose}
              trailing={<ExternalLink className="size-3.5 text-[var(--text-muted)]" />}
            />
            <DropdownMenuItem
              label="Shortcuts (⌘K)"
              onClick={() => {
                onOpenSettings('preferences');
                onClose();
              }}
            />
          </>
        );
    }
  };

  const renderDesktopSubmenu = (id: Exclude<SubmenuId, null>, widthClass = 'w-56') => (
    <AnimatePresence>
      {isDesktop && activeSubmenu === id && (
        <DropdownMenu
          key={`desktop-submenu-${id}`}
          transformOrigin="top left"
          aria-label={SUBMENU_TITLES[id]}
          className={`absolute left-full top-0 z-50 ms-2 ${widthClass} before:absolute before:-left-2.5 before:inset-y-0 before:w-2.5 before:content-['']`}
        >
          {renderSubmenuContent(id, true)}
        </DropdownMenu>
      )}
    </AnimatePresence>
  );

  const rootItems = (
    <>
      {/* Profile Header */}
      <div className="mb-1 shrink-0 px-2 py-1.5">
        <div className="flex w-full min-w-0 flex-row items-center justify-start gap-x-3">
          <div className="flex size-8 shrink-0 aspect-square items-center justify-center rounded-[8px] bg-[var(--secondary-200)] text-xs font-semibold text-[var(--text-subtle)] dark:text-[#b4b4b8]">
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

      {/* Organization */}
      <div
        className="relative shrink-0"
        onMouseEnter={() => {
          if (isDesktop) setActiveSubmenu('organization');
        }}
      >
        <DropdownMenuItem
          aria-haspopup="menu"
          aria-expanded={activeSubmenu === 'organization'}
          active={activeSubmenu === 'organization'}
          onClick={() => toggleSubmenu('organization')}
          icon={<Building2 className="size-4" />}
          label="Organization"
          trailing={
            <span className="flex max-w-[96px] items-center gap-1 text-xs font-normal text-[var(--text-muted)]">
              <span className="truncate">{activeOrganization}</span>
              <ChevronRight className="size-3.5 shrink-0 text-[var(--text-muted)]" />
            </span>
          }
        />
        {renderDesktopSubmenu('organization')}
      </div>

      {/* Workspace */}
      <div
        className="relative shrink-0"
        onMouseEnter={() => {
          if (isDesktop) setActiveSubmenu('workspace');
        }}
      >
        <DropdownMenuItem
          aria-haspopup="menu"
          aria-expanded={activeSubmenu === 'workspace'}
          active={activeSubmenu === 'workspace'}
          onClick={() => toggleSubmenu('workspace')}
          icon={<Hash className="size-4" />}
          label="Workspace"
          trailing={
            <span className="flex max-w-[96px] items-center gap-1 text-xs font-normal text-[var(--text-muted)]">
              <span className="truncate">{activeWorkspace}</span>
              <ChevronRight className="size-3.5 shrink-0 text-[var(--text-muted)]" />
            </span>
          }
        />
        {renderDesktopSubmenu('workspace')}
      </div>

      <DropdownMenuDivider />

      <DropdownMenuItem
        icon={<Settings className="size-4" />}
        label="Settings"
        onMouseEnter={() => {
          if (isDesktop) setActiveSubmenu(null);
        }}
        onClick={() => {
          onOpenSettings('profile');
          onClose();
        }}
      />

      <DropdownMenuItem
        icon={<Lock className="size-4" />}
        label="Security & Access"
        onMouseEnter={() => {
          if (isDesktop) setActiveSubmenu(null);
        }}
        onClick={() => {
          onOpenSettings('security');
          onClose();
        }}
      />

      {/* Limits */}
      <div
        className="relative shrink-0"
        onMouseEnter={() => {
          if (isDesktop) setActiveSubmenu('limits');
        }}
      >
        <DropdownMenuItem
          aria-haspopup="menu"
          aria-expanded={activeSubmenu === 'limits'}
          active={activeSubmenu === 'limits'}
          onClick={() => toggleSubmenu('limits')}
          icon={<Gauge className="size-4" />}
          label="Limits"
          trailing={<ChevronRight className="size-3.5 shrink-0 text-[var(--text-muted)]" />}
        />
        {renderDesktopSubmenu('limits', 'w-60')}
      </div>

      {/* Support */}
      <div
        className="relative shrink-0"
        onMouseEnter={() => {
          if (isDesktop) setActiveSubmenu('support');
        }}
      >
        <DropdownMenuItem
          aria-haspopup="menu"
          aria-expanded={activeSubmenu === 'support'}
          active={activeSubmenu === 'support'}
          onClick={() => toggleSubmenu('support')}
          icon={<CircleHelp className="size-4" />}
          label="Support"
          trailing={<ChevronRight className="size-3.5 shrink-0 text-[var(--text-muted)]" />}
        />
        {renderDesktopSubmenu('support', 'w-52')}
      </div>

      <DropdownMenuItem
        icon={<LogOut className="size-4" />}
        label="Log out"
        onMouseEnter={() => {
          if (isDesktop) setActiveSubmenu(null);
        }}
        onClick={() => {
          onLogOut();
          onClose();
        }}
      />

      {exploreLinks && exploreLinks.length > 0 && (
        <>
          <DropdownMenuDivider />
          <DropdownMenuLabel>Explore Soodoh</DropdownMenuLabel>
          {exploreLinks.map((link) => (
            <DropdownMenuItem
              key={link.id}
              label={link.label}
              trailing={<ExternalLink className="size-3.5 shrink-0 text-[var(--text-muted)]" />}
              onClick={() => {
                link.onSelect();
                onClose();
              }}
            />
          ))}
        </>
      )}

      <DropdownMenuDivider />

      {/* Theme Selector Row: Light / Dark / System */}
      <div
        className="flex shrink-0 items-center gap-1.5 px-2 py-1 text-[var(--text-subtle)]"
        onMouseEnter={() => {
          if (isDesktop) setActiveSubmenu(null);
        }}
      >
        {(
          [
            { id: 'light', label: 'Light', Icon: Sun },
            { id: 'dark', label: 'Dark', Icon: Moon },
            { id: 'system', label: 'System', Icon: Laptop },
          ] as const
        ).map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            role="menuitemradio"
            aria-label={label}
            aria-checked={theme === id}
            onClick={() => onThemeChange(id)}
            className={getTactileButtonClassName({
              variant: 'ghost',
              size: 'icon',
              className: 'size-8 rounded-[8px]',
            })}
          >
            <Icon className="size-4" />
          </button>
        ))}
      </div>

      {/* Footer Legal Info */}
      <p className="mt-1 shrink-0 px-2 text-xs text-[var(--text-muted)]">soodoh ©2026</p>
      <p className="mt-1 shrink-0 px-2 pb-0.5 text-xs text-[var(--text-muted)]">
        <a
          rel="noopener noreferrer"
          href="https://soodoh.ai/terms"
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
          href="https://soodoh.ai/privacy"
          target="_blank"
          className="hover:text-[var(--text-default)] transition-colors"
        >
          Privacy policy
        </a>
      </p>
    </>
  );

  return (
    <AnimatePresence>
      {open && (
        <DropdownMenu
          key="account-menu-popover"
          transformOrigin="bottom left"
          aria-orientation="vertical"
          aria-label="Account menu"
          onMouseLeave={() => {
            if (isDesktop) setActiveSubmenu(null);
          }}
          className="absolute bottom-[calc(100%+10px)] left-0 z-50 w-[min(17.5rem,calc(100vw-48px))] md:w-[17.5rem] max-h-[calc(100dvh-112px)] md:max-h-none overflow-y-auto overflow-x-hidden md:overflow-visible soodoh-scrollbar"
        >
          {isDesktop ? (
            rootItems
          ) : (
            <div className="relative w-full min-w-0 overflow-hidden">
              <AnimatePresence initial={false} mode="sync">
                {activeSubmenu === null ? (
                  <motion.div
                    key="mobile-account-root"
                    {...ROOT_DRILL_MOTION}
                    className="flex w-full min-w-0 flex-col gap-0.5 bg-[var(--bg-menu)]"
                  >
                    {rootItems}
                  </motion.div>
                ) : (
                  <motion.div
                    key={`mobile-account-sub-${activeSubmenu}`}
                    {...DRILL_MOTION}
                    className="flex w-full min-w-0 flex-col gap-0.5 bg-[var(--bg-menu)]"
                  >
                    <DropdownMenuSubHeader
                      title={SUBMENU_TITLES[activeSubmenu]}
                      onBack={() => setActiveSubmenu(null)}
                    />
                    {renderSubmenuContent(activeSubmenu, false)}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </DropdownMenu>
      )}
    </AnimatePresence>
  );
});
