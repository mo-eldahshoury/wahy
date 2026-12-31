import type { NextConfig } from 'next';

const config: NextConfig = {
    async redirects() {
        return [
            { source: '/quran/:surah', destination: '/quran?surah=:surah', permanent: false },
            { source: '/prayer-times', has: [{ type: 'query', key: 'tab', value: 'qibla' }], destination: '/qibla', permanent: false },
        ];
    },
};
export default config;
