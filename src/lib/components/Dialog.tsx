import { useEffect, useRef, type ReactNode } from "react";
import { Button } from "./Button";
import { IconX } from "./icons/IconX";
import { cn } from "../utils";

export interface DialogProps {
    open?: boolean;
    title?: ReactNode;
    description?: ReactNode;
    maxWidth?: string;
    children?: ReactNode;
    footer?: ReactNode;
    className?: string;
    onClose?: () => void;
}

export function Dialog({
    open = false,
    title,
    description,
    maxWidth = "480px",
    children,
    footer,
    className,
    onClose,
}: DialogProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;
        if (open) {
            if (!dialog.open) {
                try {
                    dialog.showModal();
                } catch {}
            }
        } else {
            if (dialog.open) {
                try {
                    dialog.close();
                } catch {}
            }
        }
    }, [open]);

    const closeDialog = () => {
        onClose?.();
    };

    const handleBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
        if (dialogRef.current && e.target === dialogRef.current) {
            closeDialog();
        }
    };

    const handleCancel = (e: React.SyntheticEvent) => {
        e.preventDefault();
        closeDialog();
    };

    return (
        <dialog
            ref={dialogRef}
            className={cn("soodoh-dialog", className)}
            onClick={handleBackdropClick}
            onCancel={handleCancel}
            style={{ ["--dialog-max-width" as any]: maxWidth }}
        >
            <div className="dialog-surface">
                <div className="dialog-header">
                    <div className="header-titles">
                        {title && <h3 className="dialog-title font-brand">{title}</h3>}
                        {description && <p className="dialog-description">{description}</p>}
                    </div>
                    <Button
                        circle
                        transparent
                        className="close-btn"
                        aria-label="Close dialog"
                        onClick={closeDialog}
                    >
                        <IconX size={16} />
                    </Button>
                </div>

                {children && <div className="dialog-body">{children}</div>}

                {footer && <div className="dialog-footer">{footer}</div>}
            </div>
        </dialog>
    );
}

export default Dialog;
