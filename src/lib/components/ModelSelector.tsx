import { useMemo } from "react";
import { Dropdown, type DropdownOption } from "./Dropdown";

export interface ModelTier {
    key: string;
    label: string;
    description?: string;
}

const DEFAULT_TIERS: ModelTier[] = [
    { key: "fast", label: "Fast", description: "Low-latency responses for quick queries" },
    { key: "smart", label: "Smart", description: "High-reasoning general agent" },
    { key: "deep", label: "Deep", description: "Exhaustive research with deep thinking" },
];

export interface ModelSelectorProps {
    tier?: string;
    tiers?: ModelTier[];
    disabled?: boolean;
    placement?: "bottom" | "top";
    className?: string;
    onChange?: (tier: string) => void;
}

export function ModelSelector({
    tier = "smart",
    tiers = DEFAULT_TIERS,
    disabled = false,
    placement = "top",
    className,
    onChange,
}: ModelSelectorProps) {
    const options: DropdownOption[] = useMemo(
        () =>
            (tiers ?? DEFAULT_TIERS).map((t) => ({
                value: t.key,
                label: t.label,
                hint: t.description,
            })),
        [tiers]
    );

    return (
        <Dropdown
            pill
            small
            placement={placement}
            disabled={disabled}
            className={className}
            value={tier}
            options={options}
            onChange={onChange}
            aria-label="Execution Tier"
        />
    );
}

export default ModelSelector;
