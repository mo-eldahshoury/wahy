# Wahy Burgundy integration patch
This is an additive patch, not a rebuilt application. The previous full Wahy archive was not accessible in this session.
1. Copy `src/styles/wahy-burgundy.css` into your project and import it from `src/app/globals.css` using `@import '../styles/wahy-burgundy.css';` (or import in `layout.tsx` after globals).
2. Integrate `src/components/MushafPageFrame.tsx` into the existing Quran reader and pass existing audio, tafsir, and progress callbacks. Do not replace the reader wholesale.
3. Replace old emerald/green Tailwind classes across the project with the provided tokens. This cannot be safely automated without the actual project files.
4. Persist `readingMode: 'ayah' | 'mushaf'` in existing `wahy:settings:v1` state; normalize legacy values on hydration. Preserve AudioProvider/useAudio and API routes.
5. Preserve suppressHydrationWarning on html and body; normalize fontSize before calling toUpperCase.
6. Test build, routes, offline behavior and hydration in the full project. This patch alone cannot verify them.
