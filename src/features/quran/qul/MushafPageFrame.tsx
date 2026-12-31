import type { ReactNode } from 'react';

export function MushafPageFrame({ children }: { children: ReactNode }) {
    return <article className="mushaf-sheet">{children}</article>;
}
