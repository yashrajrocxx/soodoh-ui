import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, MoreHorizontal, RotateCcw, Trash2, X } from '../../PixelIcons';
import {
  BACKDROP_TRANSITION,
  CHECK_POP_MOTION,
  MODAL_TRANSITION,
  POPOVER_TRANSITION,
} from '../../../data/motionTokens';
import { TactileButton } from '../../ui/TactileButton';

interface KnowledgeViewProps {
  onRunPrompt: (prompt: string) => void;
}

function GearSparkleIcon({ className = 'size-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 2.5l1.6 1.5 2.2-.3.8 2.1 2.1.8-.3 2.2 1.5 1.6-1.5 1.6.3 2.2-2.1.8-.8 2.1-2.2-.3L12 18.5l-1.6-1.5-2.2.3-.8-2.1-2.1-.8.3-2.2L4.1 10.6l1.5-1.6-.3-2.2 2.1-.8.8-2.1 2.2.3L12 2.5z" />
      <path d="M12 7.8v5.6M9.2 10.6h5.6" strokeWidth="1.4" />
    </svg>
  );
}

function SlackBrandIcon({ className = 'size-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M6.2 14.4a1.8 1.8 0 1 1-1.8-1.8h1.8v1.8zm.9 0a1.8 1.8 0 1 1 3.6 0v4.5a1.8 1.8 0 1 1-3.6 0v-4.5z" fill="#E01E5A" />
      <path d="M9.6 6.2a1.8 1.8 0 1 1 1.8-1.8v1.8H9.6zm0 .9a1.8 1.8 0 1 1 0 3.6H5.1a1.8 1.8 0 1 1 0-3.6h4.5z" fill="#36C5F0" />
      <path d="M17.8 9.6a1.8 1.8 0 1 1 1.8 1.8h-1.8V9.6zm-.9 0a1.8 1.8 0 1 1-3.6 0V5.1a1.8 1.8 0 1 1 3.6 0v4.5z" fill="#2EB67D" />
      <path d="M14.4 17.8a1.8 1.8 0 1 1-1.8 1.8v-1.8h1.8zm0-.9a1.8 1.8 0 1 1 0-3.6h4.5a1.8 1.8 0 1 1 0 3.6h-4.5z" fill="#ECB22E" />
    </svg>
  );
}

function OutlookBrandIcon({ className = 'size-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="6" y="4" width="14" height="15" rx="2" fill="#0A2767" />
      <path d="M6 10l7 4.2L20 10v7a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-7z" fill="#28A8EA" />
      <path d="M6 10l7 4.2L20 10" stroke="#50D9FF" strokeWidth="0.9" />
      <rect x="3" y="8" width="10" height="10" rx="1.8" fill="#1473E6" />
      <circle cx="8" cy="13" r="2.5" stroke="#ffffff" strokeWidth="1.6" />
    </svg>
  );
}

function SharePointBrandIcon({ className = 'size-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="13.5" cy="9" r="5" fill="#036C70" />
      <circle cx="16.5" cy="14" r="3.8" fill="#1A9BA1" />
      <circle cx="12.5" cy="17.2" r="3" fill="#37C6D0" />
      <rect x="3.5" y="8" width="9.5" height="9.5" rx="1.8" fill="#038387" />
      <path
        d="M9.6 11.2c-.3-.4-.8-.6-1.4-.6-.8 0-1.3.4-1.3.9 0 .6.5.8 1.4 1 1.3.3 2 .8 2 1.8 0 1.1-.9 1.9-2.3 1.9-.9 0-1.7-.3-2.2-.8l.7-.9c.4.4 1 .6 1.5.6.7 0 1.2-.3 1.2-.8 0-.5-.4-.7-1.4-.9-1.2-.3-1.9-.8-1.9-1.8 0-1.1.9-1.8 2.2-1.8.8 0 1.5.2 2 .6l-.5.8z"
        fill="#ffffff"
      />
    </svg>
  );
}

export function KnowledgeView({ onRunPrompt }: KnowledgeViewProps) {
  // Default to Slide 2 ("You're in control")
  const [activeSlide, setActiveSlide] = useState<number>(1);
  const [bannerVisible, setBannerVisible] = useState(true);
  const [knowledgeEnabled, setKnowledgeEnabled] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [learnMoreOpen, setLearnMoreOpen] = useState(false);

  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const slides = [
    {
      id: 'welcome',
      title: 'Welcome to Knowledge',
      description:
        "Knowledge organizes and recalls insights from past chats, so you don't have to. The more it learns, the more accurate and relevant your answers become.",
      leftContent: (
        <div className="w-full max-w-[360px] h-full rounded-t-2xl bg-[var(--bg-knowledge-card)] px-5 pt-5 pb-5 sm:px-7 sm:pt-7 sm:pb-6 border-t border-x border-[var(--border-default)]/50 shadow-sm">
          <div className="text-[18px] font-semibold text-[var(--text-default)]">Personal insights</div>
          <div className="mt-5 text-[14px] font-semibold text-[var(--text-default)]">Preferences</div>
          <ol className="mt-3 space-y-2.5 text-[13.5px] text-[var(--text-subtle)]">
            <li>1. Prefers concise executive briefs</li>
            <li>2. Leads Project Alpha launch</li>
            <li>3. Works in Default Workspace</li>
          </ol>
        </div>
      ),
    },
    {
      id: 'control',
      title: "You're in control",
      description:
        'You can update, delete and turn off Knowledge at any time. We never save any sensitive information about you.',
      leftContent: (
        <div className="w-full max-w-[360px] h-full rounded-t-2xl bg-[var(--bg-knowledge-card)] px-5 pt-5 pb-5 sm:px-7 sm:pt-7 sm:pb-6 border-t border-x border-[var(--border-default)]/50 shadow-sm">
          <div className="text-[18px] font-semibold text-[var(--text-default)]">Activity log</div>
          <div className="mt-5 text-[14px] font-semibold text-[var(--text-default)]">This week</div>
          <ol className="mt-3 space-y-2.5 text-[13.5px] text-[var(--text-subtle)]">
            <li>1. Kicked off Project Alpha</li>
            <li>2. Synced with Operations team</li>
            <li>3. Created SKO presentation</li>
          </ol>
        </div>
      ),
    },
    {
      id: 'automations',
      title: 'Build powerful automations',
      description:
        'Pair Knowledge with connectors and scheduled tasks to keep your knowledge base up-to-date, and automate your work.',
      leftContent: (
        <div className="w-full max-w-[360px] h-full rounded-t-2xl bg-[var(--bg-knowledge-card)] px-5 pt-5 pb-5 sm:px-7 sm:pt-7 sm:pb-6 border-t border-x border-[var(--border-default)]/50 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="text-[18px] font-semibold text-[var(--text-default)]">Activity log</div>
            <div className="flex items-center gap-1.5">
              <span className="flex size-6 items-center justify-center rounded-md bg-[var(--state-soft)]">
                <SlackBrandIcon className="size-3.5" />
              </span>
              <span className="flex size-6 items-center justify-center rounded-md bg-[var(--state-soft)]">
                <OutlookBrandIcon className="size-3.5" />
              </span>
              <span className="flex size-6 items-center justify-center rounded-md bg-[var(--state-soft)]">
                <SharePointBrandIcon className="size-3.5" />
              </span>
            </div>
          </div>
          <div className="mt-5 text-[14px] font-semibold text-[var(--text-default)]">Auto-synced</div>
          <ol className="mt-3 space-y-2.5 text-[13.5px] text-[var(--text-subtle)]">
            <li className="text-[#fa500f] font-medium">1. Synced Q2 roadmap milestones</li>
            <li>2. Updated Operations action items</li>
            <li>3. Indexed SKO slide deck notes</li>
          </ol>
        </div>
      ),
    },
  ];

  const currentSlide = slides[activeSlide];

  return (
    <div className="mx-auto w-full max-w-[1024px] px-4 sm:px-6 lg:px-10 pt-5 md:pt-[52px] pb-8 md:pb-16">
      {/* Header Row */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-[22px] sm:text-[24px] leading-7 sm:leading-8 font-medium tracking-[-0.015em] text-[var(--text-default)]">
              Knowledge
            </h1>
            <span className="inline-flex h-[22px] items-center rounded-[5px] bg-[var(--bg-badge-blue)] px-2 text-[11.5px] font-medium text-[var(--text-badge-blue)]">
              Preview
            </span>
          </div>
          <p className="mt-1 text-[13.5px] text-[var(--text-muted)]">
            Knowledge automatically saves and organizes key insights from your chats.
          </p>
        </div>

        <div className="relative shrink-0" ref={menuRef}>
          <button
            type="button"
            aria-label="Knowledge options"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
            className="apple-press flex size-8 items-center justify-center rounded-md bg-[var(--state-soft)] text-[var(--text-subtle)] hover:bg-[var(--state-soft-hover)] hover:text-[var(--text-default)] cursor-pointer"
          >
            <MoreHorizontal className="size-4" />
          </button>

          <AnimatePresence>
          {menuOpen && (
            <motion.div
              key="knowledge-options-menu"
              {...POPOVER_TRANSITION}
              style={{ transformOrigin: 'top right' }}
              role="menu"
              className="absolute right-0 top-10 z-40 w-56 rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)] p-1.5 shadow-xl"
            >
              <button
                type="button"
                role="menuitemcheckbox"
                aria-checked={knowledgeEnabled}
                onClick={() => {
                  setKnowledgeEnabled((v) => !v);
                  setMenuOpen(false);
                }}
                className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-[13px] text-[var(--text-default)] hover:bg-[var(--state-ghost-hover)] cursor-pointer"
              >
                <span>Auto-save Knowledge</span>
                {knowledgeEnabled && (
                  <motion.span {...CHECK_POP_MOTION} className="inline-flex">
                    <Check className="size-3.5 text-[#fa500f]" />
                  </motion.span>
                )}
              </button>
              {!bannerVisible && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setBannerVisible(true);
                    setMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[13px] text-[var(--text-default)] hover:bg-[var(--state-ghost-hover)] cursor-pointer"
                >
                  <RotateCcw className="size-3.5 text-[var(--text-muted)]" />
                  <span>Show welcome guide</span>
                </button>
              )}
              <div className="my-1 h-px bg-[var(--border-default)]" />
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onRunPrompt('Sanitize my Knowledge base and identify any outdated or duplicate entries.');
                  setMenuOpen(false);
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[13px] text-[var(--text-default)] hover:bg-[var(--state-ghost-hover)] cursor-pointer"
              >
                <Trash2 className="size-3.5 text-[var(--text-muted)]" />
                <span>Review & clean up</span>
              </button>
            </motion.div>
          )}
          </AnimatePresence>
        </div>
      </div>

      {/* Dismissible 3-Slide Vertical Introduction Carousel */}
      <AnimatePresence initial={false}>
        {bannerVisible && (
          <motion.section
            key="knowledge-carousel"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, height: 0, marginTop: 0 }}
            transition={{ duration: 0.2 }}
            aria-label="Knowledge introduction"
            className="relative mt-6 h-auto md:h-[280px] overflow-hidden rounded-xl border border-[var(--border-knowledge-blue)] bg-[var(--bg-knowledge-blue)]"
          >
            {/* Top-right Close Button */}
            <button
              type="button"
              aria-label="Dismiss Knowledge guide"
              onClick={() => setBannerVisible(false)}
              className="absolute right-3.5 top-3.5 z-20 flex size-7 items-center justify-center rounded-md text-[var(--text-subtle)] transition-colors hover:bg-black/10 dark:hover:bg-white/10 hover:text-[var(--text-default)] cursor-pointer"
            >
              <X className="size-4 stroke-[1.75]" />
            </button>

            {/* Right-edge Vertical Pagination Dots */}
            <div
              role="tablist"
              aria-label="Knowledge guide slides"
              aria-orientation="vertical"
              className="absolute right-4 top-1/2 z-20 hidden -translate-y-1/2 md:flex flex-col items-center gap-1.5"
            >
              {slides.map((slide, idx) => {
                const isActive = idx === activeSlide;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Slide ${idx + 1}: ${slide.title}`}
                    onClick={() => setActiveSlide(idx)}
                    className={`w-1.5 rounded-full transition-[width,height,background-color] duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] cursor-pointer ${
                      isActive
                        ? 'h-4 bg-[#0b0d12]/80 dark:bg-[#050608] ring-1 ring-white/15'
                        : 'h-1.5 bg-[var(--text-muted)]/45 hover:bg-[var(--text-muted)]/75'
                    }`}
                  />
                );
              })}
            </div>

            {/* Active Slide Content */}
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={currentSlide.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="grid h-full grid-cols-1 md:grid-cols-12"
              >
                {/* Left Preview Card */}
                <div className="flex items-end justify-center px-4 pt-11 sm:px-6 sm:pt-8 md:col-span-6 md:pl-10 md:pr-4">
                  {currentSlide.leftContent}
                </div>

                {/* Right Text Block */}
                <div className="flex flex-col justify-center px-5 py-5 sm:px-6 sm:py-7 md:col-span-6 md:pl-8 md:pr-14">
                  <h2 className="text-[20px] sm:text-[22px] leading-7 font-semibold tracking-[-0.015em] text-[var(--text-default)]">
                    {currentSlide.title}
                  </h2>
                  <p className="mt-2.5 sm:mt-3 max-w-[380px] text-[13.5px] leading-[1.55] text-[var(--text-subtle)]">
                    {currentSlide.description}
                  </p>
                  <button
                    type="button"
                    onClick={() => setLearnMoreOpen(true)}
                    className="mt-4 sm:mt-5 inline-flex h-8 w-fit items-center justify-center rounded-md bg-[var(--bg-knowledge-btn)] px-3.5 text-[13px] font-medium text-[var(--text-default)] transition-colors hover:bg-[var(--state-soft-hover)] cursor-pointer"
                  >
                    Learn more
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Mobile Horizontal Pagination Dots (< md) */}
            <div
              role="tablist"
              aria-label="Knowledge guide slides mobile"
              className="flex md:hidden items-center justify-center gap-2 pb-4 pt-1"
            >
              {slides.map((slide, idx) => {
                const isActive = idx === activeSlide;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Show slide ${idx + 1}: ${slide.title}`}
                    onClick={() => setActiveSlide(idx)}
                    className={`h-1.5 rounded-full transition-[width,height,background-color] duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] cursor-pointer ${
                      isActive
                        ? 'w-5 bg-[#0b0d12]/80 dark:bg-[#050608] ring-1 ring-white/15'
                        : 'w-1.5 bg-[var(--text-muted)]/45 hover:bg-[var(--text-muted)]/75'
                    }`}
                  />
                );
              })}
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Get Started Section */}
      <section className="mt-7">
        <h2 className="mb-3.5 text-[13.5px] font-medium text-[var(--text-default)]">
          Get started with Knowledge
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Card 1: What is Knowledge? */}
          <div className="flex flex-col overflow-hidden rounded-xl border border-[var(--border-default)] bg-[var(--bg-default)]">
            <div className="flex h-[116px] items-center justify-center bg-[var(--bg-knowledge-blue)] border-b border-[var(--border-knowledge-blue)]">
              <div className="flex size-11 items-center justify-center rounded-xl border border-[var(--border-default)]/50 bg-[var(--bg-knowledge-tile)] text-[var(--text-default)] shadow-sm">
                <GearSparkleIcon className="size-5" />
              </div>
            </div>
            <div className="flex flex-1 flex-col justify-between p-5">
              <div>
                <h3 className="text-[13.5px] font-semibold text-[var(--text-default)]">
                  What is Knowledge?
                </h3>
                <p className="mt-1.5 text-[13px] leading-[1.5] text-[var(--text-muted)]">
                  See how Knowledge remembers useful context and how it can help you, with a quick
                  hands-on demo.
                </p>
              </div>
              <TactileButton
                variant="primary"
                size="sm"
                onClick={() =>
                  onRunPrompt(
                    'Explain what Knowledge is, how it helps remember useful context, and walk me through a short hands-on demo.'
                  )
                }
                className="mt-4 w-fit"
              >
                Show me
              </TactileButton>
            </div>
          </div>

          {/* Card 2: Start building my Knowledge */}
          <div className="flex flex-col overflow-hidden rounded-xl border border-[var(--border-default)] bg-[var(--bg-default)]">
            <div className="flex h-[116px] items-center justify-center gap-3 bg-[var(--bg-knowledge-blue)] border-b border-[var(--border-knowledge-blue)]">
              <div className="flex size-11 items-center justify-center rounded-xl border border-[var(--border-default)]/50 bg-[var(--bg-knowledge-tile)] shadow-sm">
                <SlackBrandIcon className="size-5" />
              </div>
              <div className="flex size-11 items-center justify-center rounded-xl border border-[var(--border-default)]/50 bg-[var(--bg-knowledge-tile)] shadow-sm">
                <OutlookBrandIcon className="size-5" />
              </div>
              <div className="flex size-11 items-center justify-center rounded-xl border border-[var(--border-default)]/50 bg-[var(--bg-knowledge-tile)] shadow-sm">
                <SharePointBrandIcon className="size-5" />
              </div>
            </div>
            <div className="flex flex-1 flex-col justify-between p-5">
              <div>
                <h3 className="text-[13.5px] font-semibold text-[var(--text-default)]">
                  Start building my Knowledge
                </h3>
                <p className="mt-1.5 text-[13px] leading-[1.5] text-[var(--text-muted)]">
                  Fill your Knowledge from the work apps you already use, or by answering a few
                  quick questions.
                </p>
              </div>
              <TactileButton
                variant="primary"
                size="sm"
                onClick={() =>
                  onRunPrompt(
                    'Set up my Knowledge base by asking me a few quick questions or pulling context from my connected work apps.'
                  )
                }
                className="mt-4 w-fit"
              >
                Start building
              </TactileButton>
            </div>
          </div>
        </div>
      </section>

      {/* Learn More Dialog */}
      <AnimatePresence>
      {learnMoreOpen && (
        <motion.div
          key="knowledge-learn-more-backdrop"
          {...BACKDROP_TRANSITION}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
          onClick={() => setLearnMoreOpen(false)}
        >
          <motion.div
            key="knowledge-learn-more-panel"
            {...MODAL_TRANSITION}
            role="dialog"
            aria-modal="true"
            aria-label="About Knowledge"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[90dvh] overflow-y-auto soodoh-scrollbar rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] p-4 sm:p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[var(--text-default)]">
                How Knowledge protects your privacy
              </h2>
              <button
                type="button"
                aria-label="Close about Knowledge dialog"
                onClick={() => setLearnMoreOpen(false)}
                className="apple-press flex size-7 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--state-ghost-hover)] hover:text-[var(--text-default)] cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>
            <ul className="mt-4 space-y-2.5 text-sm text-[var(--text-subtle)]">
              <li>• Only reusable work context and stated preferences are saved.</li>
              <li>• Passwords, payment numbers, and personal credentials are excluded automatically.</li>
              <li>• You can inspect, edit, or disable Knowledge at any time from the options menu.</li>
            </ul>
            <div className="mt-5 flex justify-end">
              <TactileButton
                variant="primary"
                size="sm"
                onClick={() => setLearnMoreOpen(false)}
              >
                Got it
              </TactileButton>
            </div>
          </motion.div>
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  );
}
