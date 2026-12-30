# Wahy — Quran & Adhkar PWA

A Progressive Web App (PWA) built with **Next.js**, **TypeScript**, and **Tailwind CSS** for reading the Quran (Hafs 'an 'Asim), listening to multiple reciters, browsing tafsir, tracking adhkar/wird, and checking prayer times and Qibla—with RTL support and Dark/Light themes.

## Highlights
- **Quran Reader (`Reader`):** Switch between verse-by-verse and Madinah Mushaf modes, adjust font size, manage bookmarks, and read tafsir (Al-Muyassar / Ibn Kathir Arabic) with keyboard shortcuts.
- **Faster Surah Navigation:** Surah selector in the reader header, previous/next controls, and optional auto-advance to the next surah.
- **Floating Audio Player (`FloatingAudioPlayer`):** Supports multiple reciters (e.g., Al-Afasy, Al-Husary, Nasser Al-Qatami), guards against duplicate reloads, provides a retry action on network drops, and distinguishes ayah vs. full-surah playback errors.
- **Custom Branding & Navigation:** Sidebar and UI icons combining `lucide-react` with custom theme-aware SVGs in `src/components/icons/WahyIcons.tsx`.

## Getting Started
```bash
npm install
npm run dev
