import React from 'react';
import { cn } from '../../utils';

export interface SpectrumDividerProps {
  /** Height preset of the 5-band warm accent bar. */
  height?: 'xs' | 'sm' | 'md' | 'lg';
  /** Custom 5 CSS colors for the spectrum segments. */
  colors?: [string, string, string, string, string];
  className?: string;
}

const HEIGHT_CLASSES = {
  xs: 'h-1',
  sm: 'h-2',
  md: 'h-3.5',
  lg: 'h-5',
};

const DEFAULT_SPECTRUM: [string, string, string, string, string] = [
  '#ffaf01',
  '#ff8204',
  '#fa500f',
  '#e51300',
  '#c4001d',
];

/**
 * Signature 5-segment horizontal spectrum band used as section and footer dividers.
 */
export function SpectrumDivider({
  height = 'sm',
  colors = DEFAULT_SPECTRUM,
  className,
}: SpectrumDividerProps) {
  return (
    <div
      className={cn('grid grid-cols-5 w-full', HEIGHT_CLASSES[height], className)}
      aria-hidden="true"
    >
      {colors.map((color, idx) => (
        <div key={idx} style={{ backgroundColor: color }} />
      ))}
    </div>
  );
}
