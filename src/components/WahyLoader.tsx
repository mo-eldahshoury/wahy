export function WahyLoader({ label = 'جارٍ التحميل...', size = 44 }: { label?: string; size?: number }) {
    return (
        <div className="wahy-loader" role="status">
            <img src="/logo-wahy.png" alt="" width={size} height={size} />
            <span className="muted text-sm">{label}</span>
        </div>
    );
}
