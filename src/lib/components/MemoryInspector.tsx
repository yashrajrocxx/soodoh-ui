import { useState, useEffect } from "react";
import { Button } from "./Button";
import { IconX } from "./icons/IconX";
import { cn } from "../utils";

export interface MemoryConnectedNode {
    id: string | number;
    label: string;
    layer?: string;
    isTriadic?: boolean;
}

export interface MemoryInspectorNode {
    id: string | number;
    layer?: string;
    label?: string;
    content?: string;
    version?: number;
    pinned?: boolean;
    scopeLevel?: "GLOBAL" | "DOMAIN" | "PROJECT" | "TASK" | "SESSION" | string;
    canonicalDomain?: string;
    sourceType?: string;
    evidenceCount?: number;
    confidence?: number;
    strength?: number;
    lastAccessed?: number | string | Date;
    behaviorAction?: string;
    connectedNodes?: MemoryConnectedNode[];
}

export interface MemoryInspectorProps {
    node?: MemoryInspectorNode | null;
    open?: boolean;
    className?: string;
    onClose?: () => void;
    onRevise?: (id: string | number, newContent: string) => void | Promise<void>;
    onPin?: (id: string | number, pinned: boolean) => void | Promise<void>;
    onDelete?: (id: string | number) => void | Promise<void>;
    onFocusNode?: (id: string | number) => void;
}

export function MemoryInspector({
    node = null,
    open = true,
    className,
    onClose,
    onRevise,
    onPin,
    onDelete,
    onFocusNode,
}: MemoryInspectorProps) {
    const [isEditing, setIsEditing] = useState(false);
    const [editDraft, setEditDraft] = useState("");
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (node) {
            setEditDraft(node.content || node.label || "");
            setIsEditing(false);
        }
    }, [node]);

    if (!open || !node) return null;

    const confidencePct = Math.round(
        (node.confidence ?? 1.0) <= 1 ? (node.confidence ?? 1.0) * 100 : (node.confidence ?? 100)
    );

    async function handleSave() {
        if (!node || !editDraft.trim()) return;
        setIsSaving(true);
        try {
            await onRevise?.(node.id, editDraft.trim());
            setIsEditing(false);
        } finally {
            setIsSaving(false);
        }
    }

    function handleTogglePin() {
        if (!node) return;
        onPin?.(node.id, !node.pinned);
    }

    return (
        <div className={cn("soodoh-memory-panel", className)} role="complementary" aria-label="Memory Inspector">
            <div className="panel-header">
                <div className="header-titles">
                    <h4 className="panel-title font-brand">{node.label || "Memory Detail"}</h4>
                    {node.layer && (
                        <span className="panel-subtitle font-mono">
                            {node.layer} · v{node.version ?? 1}
                        </span>
                    )}
                </div>

                <div className="header-actions">
                    <Button
                        circle
                        transparent
                        style={{ ["--size" as any]: "26px" }}
                        onClick={handleTogglePin}
                        title={node.pinned ? "Unpin memory" : "Pin memory"}
                        aria-label={node.pinned ? "Unpin memory" : "Pin memory"}
                    >
                        <svg
                            width="13"
                            height="13"
                            viewBox="0 0 24 24"
                            fill={node.pinned ? "currentColor" : "none"}
                            stroke="currentColor"
                            strokeWidth="2"
                        >
                            <line x1="12" y1="17" x2="12" y2="22" />
                            <path d="M5 17h14v-2l-2-3V5a2 2 0 0 0-2-2H9a2 2 0 0 0-2 2v7l-2 3v2z" />
                        </svg>
                    </Button>

                    <Button
                        circle
                        transparent
                        style={{ ["--size" as any]: "26px" }}
                        onClick={onClose}
                        title="Close"
                        aria-label="Close inspector"
                    >
                        <IconX size={14} />
                    </Button>
                </div>
            </div>

            <div className="panel-body">
                <div className="content-block">
                    {isEditing ? (
                        <>
                            <textarea
                                value={editDraft}
                                onChange={(e) => setEditDraft(e.target.value)}
                                className="edit-textarea"
                                rows={3}
                                placeholder="Observation text..."
                            />
                            <div className="edit-actions">
                                <Button
                                    transparent
                                    style={{ height: "28px", fontSize: "12px" }}
                                    onClick={() => setIsEditing(false)}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    primary
                                    style={{ height: "28px", fontSize: "12px" }}
                                    disabled={isSaving}
                                    onClick={handleSave}
                                >
                                    Save
                                </Button>
                            </div>
                        </>
                    ) : (
                        <>
                            <p className="content-text">{node.content || node.label}</p>
                            <button
                                type="button"
                                className="inline-edit-btn font-mono"
                                onClick={() => setIsEditing(true)}
                            >
                                Edit
                            </button>
                        </>
                    )}
                </div>

                <div className="properties-list">
                    {node.scopeLevel && (
                        <div className="prop-row">
                            <span className="prop-key">Scope</span>
                            <span className="prop-val">{node.scopeLevel}</span>
                        </div>
                    )}

                    {node.sourceType && (
                        <div className="prop-row">
                            <span className="prop-key">Provenance</span>
                            <span className="prop-val">{node.sourceType}</span>
                        </div>
                    )}

                    <div className="prop-row">
                        <span className="prop-key">Confidence</span>
                        <span className="prop-val">{confidencePct}%</span>
                    </div>

                    {node.canonicalDomain && (
                        <div className="prop-row">
                            <span className="prop-key">Domain</span>
                            <span className="prop-val font-mono">{node.canonicalDomain}</span>
                        </div>
                    )}

                    {node.behaviorAction && (
                        <div className="prop-row">
                            <span className="prop-key">Trigger</span>
                            <code className="prop-code font-mono">{node.behaviorAction}</code>
                        </div>
                    )}
                </div>

                {node.connectedNodes && node.connectedNodes.length > 0 && (
                    <div className="synapses-section">
                        <span className="synapses-title">Connected ({node.connectedNodes.length})</span>
                        <div className="synapses-row">
                            {node.connectedNodes.map((conn) => (
                                <button
                                    key={conn.id}
                                    type="button"
                                    className="synapse-pill"
                                    onClick={() => onFocusNode?.(conn.id)}
                                >
                                    <span className="synapse-text">{conn.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            <div className="panel-footer">
                {onDelete && (
                    <Button
                        transparent
                        style={{ height: "30px", fontSize: "12px", color: "var(--tertiary)" }}
                        onClick={() => onDelete?.(node.id)}
                    >
                        Forget
                    </Button>
                )}

                <Button
                    style={{ height: "30px", fontSize: "12px", marginLeft: "auto" }}
                    onClick={onClose}
                >
                    Done
                </Button>
            </div>
        </div>
    );
}

export default MemoryInspector;
