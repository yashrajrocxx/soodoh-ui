import { useState, useEffect, type HTMLAttributes } from "react";
import { cn } from "../utils";

export type AvatarStatus = "online" | "busy" | "offline" | "away";
export type AvatarSize = number | "sm" | "md" | "lg";

export interface UserAvatarProps extends HTMLAttributes<HTMLDivElement> {
    name?: string;
    src?: string;
    seed?: string;
    size?: AvatarSize;
    status?: AvatarStatus;
    className?: string;
}

export function UserAvatar({
    name = "",
    src,
    seed,
    size = 34,
    status,
    className,
    style,
    ...rest
}: UserAvatarProps) {
    const [imgError, setImgError] = useState(false);

    useEffect(() => {
        setImgError(false);
    }, [src]);

    const pixelSize =
        typeof size === "number"
            ? size
            : size === "sm"
            ? 28
            : size === "lg"
            ? 44
            : 34;

    const initials = (() => {
        if (!name) return "";
        const parts = name.trim().split(/\s+/);
        if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
        return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    })();

    return (
        <div
            className={cn("user-avatar-root", className)}
            style={{ width: `${pixelSize}px`, height: `${pixelSize}px`, ...style }}
            aria-label={name || "User Avatar"}
            {...rest}
        >
            {src && !imgError ? (
                <img
                    src={src}
                    alt={name || "Avatar"}
                    className="avatar-image"
                    onError={() => setImgError(true)}
                />
            ) : initials ? (
                <div
                    className="avatar-fallback font-brand"
                    style={{ fontSize: `${Math.round(pixelSize * 0.38)}px` }}
                >
                    {initials}
                </div>
            ) : (
                <svg
                    viewBox="0 0 24 24"
                    className="avatar-silhouette"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                </svg>
            )}

            {status && (
                <span
                    className={cn("status-indicator", status)}
                    style={{
                        ["--dot-size" as any]: `${Math.max(7, Math.round(pixelSize * 0.24))}px`,
                    }}
                />
            )}
        </div>
    );
}

export default UserAvatar;
