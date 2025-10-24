import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./app/i18n/request.js')

const nextConfig = {};

export default withNextIntl(nextConfig);