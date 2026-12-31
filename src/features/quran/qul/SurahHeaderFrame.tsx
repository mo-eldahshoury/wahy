export function SurahHeaderFrame({ surahName }: { surahName: string }) {
    return (
        <div className="qul-line qul-header" role="heading" aria-level={2}>
            <svg viewBox="0 0 600 60" preserveAspectRatio="none" aria-hidden="true">
                <path d="M26 5H574L595 30L574 55H26L5 30Z" className="qul-header-outer" />
                <path d="M32 11H568L584 30L568 49H32L16 30Z" className="qul-header-inner" />
            </svg>
            <span>سورة {surahName}</span>
        </div>
    );
}
