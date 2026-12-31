import type { NextConfig } from 'next';

const config: NextConfig = {
    async rewrites() {
        // لا تُقدَّم الأرشيفات المضغوطة من public
        return { beforeFiles: [{ source: '/:file(.*\\.(?:zip|bz2|gz))', destination: '/_not-found' }], afterFiles: [], fallback: [] };
    },
    async redirects() {
        return [
            { source: '/quran/:surah', destination: '/quran?surah=:surah', permanent: false },
            { source: '/prayer-times', has: [{ type: 'query', key: 'tab', value: 'qibla' }], destination: '/qibla', permanent: false },
        ];
    },
};
export default config;
