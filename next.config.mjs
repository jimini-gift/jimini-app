export default {
    experimental: { serverActions: { bodySizeLimit: '4.4mb' } },
    serverExternalPackages: ['@electric-sql/pglite'],
    async headers() {
        return [{ source: '/:path*', headers: [{ key: 'Referrer-Policy', value: 'no-referrer' }, { key: 'X-Robots-Tag', value: 'noindex, nofollow' }] }];
    },
};
