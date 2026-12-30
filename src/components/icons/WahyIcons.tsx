'use client';

import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

export function TasbihIcon({ className = 'w-5 h-5', ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            aria-hidden="true"
            {...props}
        >
            <path d="M12 3v3" />
            <circle cx="12" cy="7.5" r="1.5" />
            <circle cx="16.5" cy="9.5" r="1.5" />
            <circle cx="18.5" cy="14" r="1.5" />
            <circle cx="16" cy="18.5" r="1.5" />
            <circle cx="12" cy="20" r="1.5" />
            <circle cx="8" cy="18.5" r="1.5" />
            <circle cx="5.5" cy="14" r="1.5" />
            <circle cx="7.5" cy="9.5" r="1.5" />
            <path d="M12 20v2" />
        </svg>
    );
}

export function MosqueClockIcon({ className = 'w-5 h-5', ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            aria-hidden="true"
            {...props}
        >
            <path d="M12 2c-2.5 2.4-4.5 4.2-4.5 6.5h9C16.5 6.2 14.5 4.4 12 2Z" />
            <path d="M4 21v-7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v7" />
            <path d="M3 21h18" />
            <circle cx="12" cy="15.5" r="2.5" />
            <path d="M12 14.2v1.3l.9.6" />
        </svg>
    );
}

export function QiblaCompassIcon({ className = 'w-5 h-5', ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            aria-hidden="true"
            {...props}
        >
            <circle cx="12" cy="12" r="9" />
            <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
        </svg>
    );
}
