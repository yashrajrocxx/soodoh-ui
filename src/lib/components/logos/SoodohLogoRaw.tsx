import type { SVGProps } from "react";

export function SoodohLogoRaw(props: SVGProps<SVGSVGElement>) {
    return (
        <svg width="256" height="256" viewBox="0 0 256 256" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
            <path
                d="M128 12L228 69.74V185.22L128 243L28 185.22V69.74L128 12Z"
                fill="currentColor"
                fillOpacity="0.15"
                stroke="currentColor"
                strokeWidth="16"
                strokeLinejoin="round"
            />
            <path
                d="M128 12V127.5M128 243V127.5M28 69.74L128 127.5M228 69.74L128 127.5M28 185.22L128 127.5M228 185.22L128 127.5"
                stroke="currentColor"
                strokeWidth="14"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <circle cx="128" cy="127.5" r="18" fill="currentColor" />
        </svg>
    );
}

export default SoodohLogoRaw;
