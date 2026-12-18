/**
 * The site is exported as static files for GitHub Pages.
 * Pages serves it from https://<user>.github.io/ScholarBee/, so the deploy workflow sets
 * PAGES_BASE_PATH=/ScholarBee. Locally it is empty and the site runs at the root.
 */
const basePath = process.env.PAGES_BASE_PATH || '';

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
