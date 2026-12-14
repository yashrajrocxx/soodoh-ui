import React from 'react';
import { cn } from '../../utils';

export interface DataTableColumn<T> {
  key: string;
  header: string;
  widthClass?: string;
  align?: 'left' | 'right';
  render: (row: T) => React.ReactNode;
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  rows: T[];
  getRowKey: (row: T) => string;
  renderMobileCard: (row: T) => React.ReactNode;
  emptyMessage?: string;
  onRowClick?: (row: T) => void;
  className?: string;
}

/**
 * Responsive data presentation matching DESIGN.md section 9.5:
 * stacked cards below sm (<640px) and fixed-layout table at >=sm.
 */
export function DataTable<T>({
  columns,
  rows,
  getRowKey,
  renderMobileCard,
  emptyMessage = 'No records found.',
  onRowClick,
  className,
}: DataTableProps<T>) {
  return (
    <div className={cn('w-full', className)}>
      <div className="flex flex-col gap-2.5 sm:hidden">
        {rows.length === 0 ? (
          <div className="rounded-xl border border-[var(--border-default)]/70 bg-[var(--bg-default)] px-4 py-10 text-center text-sm text-[var(--text-muted)]">
            {emptyMessage}
          </div>
        ) : (
          rows.map((row) => <React.Fragment key={getRowKey(row)}>{renderMobileCard(row)}</React.Fragment>)
        )}
      </div>

      <div className="hidden sm:block overflow-x-auto soodoh-scrollbar">
        <table className="w-full min-w-[580px] table-fixed border-collapse text-left">
          <thead>
            <tr className="text-[13px] font-medium text-[var(--text-default)]">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={cn(
                    'py-3 px-3 first:pl-2 last:pr-2 font-medium',
                    col.align === 'right' && 'text-right',
                    col.widthClass
                  )}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr className="border-t border-[var(--border-default)]/60">
                <td
                  colSpan={columns.length}
                  className="py-10 text-center text-sm text-[var(--text-muted)]"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr
                  key={getRowKey(row)}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={cn(
                    'border-t border-[var(--border-default)]/60 text-[13.5px] text-[var(--text-subtle)] transition-colors',
                    onRowClick && 'hover:bg-[var(--state-ghost-hover)] cursor-pointer'
                  )}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={cn(
                        'py-3 px-3 first:pl-2 last:pr-2 truncate',
                        col.align === 'right' && 'text-right'
                      )}
                    >
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
