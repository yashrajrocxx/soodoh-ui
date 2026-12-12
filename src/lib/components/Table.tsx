import { useState, useMemo, type ReactNode } from "react";
import { cn } from "../utils";

export interface TableColumn<T = Record<string, unknown>> {
    key: string;
    label: string;
    align?: "left" | "center" | "right";
    width?: string;
    className?: string;
    sortable?: boolean;
}

export interface TableProps<T = Record<string, unknown>> {
    columns?: TableColumn<T>[];
    data?: T[];
    caption?: string;
    striped?: boolean;
    hoverable?: boolean;
    compact?: boolean;
    bordered?: boolean;
    emptyMessage?: string;
    className?: string;
    onRowClick?: (row: T, index: number) => void;
    header?: ReactNode;
    children?: ReactNode;
    footer?: ReactNode;
    captionSnippet?: ReactNode;
}

export function Table<T = Record<string, unknown>>({
    columns = [],
    data = [],
    caption,
    striped = false,
    hoverable = true,
    compact = false,
    bordered = false,
    emptyMessage = "No data available",
    className,
    onRowClick,
    header,
    children,
    footer,
    captionSnippet,
}: TableProps<T>) {
    const [sortKey, setSortKey] = useState<string | null>(null);
    const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

    function handleSort(column: TableColumn<T>) {
        if (!column.sortable) return;
        if (sortKey === column.key) {
            if (sortDirection === "asc") {
                setSortDirection("desc");
            } else {
                setSortKey(null);
                setSortDirection("asc");
            }
        } else {
            setSortKey(column.key);
            setSortDirection("asc");
        }
    }

    const sortedData = useMemo(() => {
        if (!sortKey || !data.length) return data;
        const key = sortKey;
        const dir = sortDirection === "asc" ? 1 : -1;
        return [...data].sort((a, b) => {
            const valA = (a as Record<string, unknown>)[key];
            const valB = (b as Record<string, unknown>)[key];
            if (valA == null && valB == null) return 0;
            if (valA == null) return 1;
            if (valB == null) return -1;
            if (typeof valA === "number" && typeof valB === "number") {
                return (valA - valB) * dir;
            }
            return String(valA).localeCompare(String(valB)) * dir;
        });
    }, [data, sortKey, sortDirection]);

    return (
        <div className={cn("soodoh-table-wrapper", bordered && "is-bordered", className)}>
            <div className="soodoh-table-scroll">
                <table
                    className={cn(
                        "soodoh-table",
                        striped && "is-striped",
                        hoverable && "is-hoverable",
                        compact && "is-compact"
                    )}
                >
                    {(caption || captionSnippet) && (
                        <caption className="soodoh-table-caption">
                            {captionSnippet ?? caption}
                        </caption>
                    )}

                    {header ? (
                        <thead className="soodoh-table-head">{header}</thead>
                    ) : columns.length > 0 ? (
                        <thead className="soodoh-table-head">
                            <tr>
                                {columns.map((col) => (
                                    <th
                                        key={col.key}
                                        className={cn(
                                            "soodoh-th",
                                            col.align && `align-${col.align}`,
                                            col.sortable && "is-sortable",
                                            sortKey === col.key && "is-active-sort",
                                            col.className
                                        )}
                                        style={{ width: col.width }}
                                        onClick={() => handleSort(col)}
                                    >
                                        <div className="th-content">
                                            <span>{col.label}</span>
                                            {col.sortable && (
                                                <span className="sort-indicator" aria-hidden="true">
                                                    {sortKey === col.key ? (
                                                        sortDirection === "asc" ? (
                                                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                                                <polyline points="18 15 12 9 6 15" />
                                                            </svg>
                                                        ) : (
                                                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                                                <polyline points="6 9 12 15 18 9" />
                                                            </svg>
                                                        )
                                                    ) : (
                                                        <svg className="sort-neutral" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                            <polyline points="8 9 12 5 16 9" />
                                                            <polyline points="16 15 12 19 8 15" />
                                                        </svg>
                                                    )}
                                                </span>
                                            )}
                                        </div>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                    ) : null}

                    <tbody className="soodoh-table-body">
                        {children ? (
                            children
                        ) : sortedData.length === 0 ? (
                            <tr>
                                <td colSpan={columns.length || 1} className="soodoh-td empty-cell">
                                    {emptyMessage}
                                </td>
                            </tr>
                        ) : (
                            sortedData.map((row, rowIndex) => {
                                const rowKey =
                                    (row as Record<string, unknown>).id ??
                                    (row as Record<string, unknown>).key ??
                                    rowIndex;

                                return (
                                    <tr
                                        key={String(rowKey)}
                                        className={cn("soodoh-tr", onRowClick && "is-clickable")}
                                        onClick={() => onRowClick?.(row, rowIndex)}
                                    >
                                        {columns.map((col) => (
                                            <td
                                                key={col.key}
                                                className={cn("soodoh-td", col.align && `align-${col.align}`)}
                                            >
                                                {String((row as Record<string, unknown>)[col.key] ?? "")}
                                            </td>
                                        ))}
                                    </tr>
                                );
                            })
                        )}
                    </tbody>

                    {footer && <tfoot className="soodoh-table-footer">{footer}</tfoot>}
                </table>
            </div>
        </div>
    );
}

export default Table;
