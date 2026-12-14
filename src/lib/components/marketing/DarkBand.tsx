import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { cn } from '../../utils';

export interface DarkBandProps {
  eyebrow?: string;
  headline: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

/**
 * Full-bleed dark editorial contrast band (#131314) designed to remain dark across both global themes.
 */
export function DarkBand({
  eyebrow,
  headline,
  action,
  children,
  className,
}: DarkBandProps) {
  return (
    <section className={cn('dark bg-[#131314] text-[#f3f3f4] border-y border-[#272729]', className)}>
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#272729]">
          <div>
            {eyebrow && (
              <div className="flex items-center gap-2 text-xs font-medium text-[#fa500f]">
                <Sparkles className="size-3.5 stroke-[1.65]" />
                <span>{eyebrow}</span>
              </div>
            )}
            <h2 className="mt-2 text-[28px] sm:text-[36px] font-normal tracking-[-0.02em] text-[#f3f3f4]">
              {headline}
            </h2>
          </div>
          {action}
        </div>

        <div className="mt-8">{children}</div>
      </div>
    </section>
  );
}

export interface EndpointTileProps {
  path: string;
  title: string;
  badge: string;
  description: string;
  icon: React.ReactNode;
  onClick?: () => void;
  className?: string;
}

/**
 * High-contrast dark tile linking directly to an application route or capability.
 */
export function EndpointTile({
  path,
  title,
  badge,
  description,
  icon,
  onClick,
  className,
}: EndpointTileProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'group flex flex-col justify-between rounded-xl border border-[#272729] bg-[#181819] p-5 text-left transition-colors hover:border-[#3a3a3e] hover:bg-[#222224] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fa500f]/40',
        className
      )}
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="flex size-8 items-center justify-center rounded-lg bg-[#222224]">
            {icon}
          </span>
          <span className="font-mono text-[11px] text-[#8e8e93]">{path}</span>
        </div>
        <h3 className="mt-4 text-base font-medium text-[#f3f3f4]">{title}</h3>
        <p className="mt-1.5 text-xs leading-relaxed text-[#d1d1d4]">{description}</p>
      </div>
      <div className="mt-4 flex items-center justify-between pt-3 border-t border-[#272729] text-xs font-medium text-[#fa500f]">
        <span>{badge}</span>
        <ArrowRight className="size-3.5 stroke-[1.65] transition-transform group-hover:translate-x-0.5" />
      </div>
    </button>
  );
}
