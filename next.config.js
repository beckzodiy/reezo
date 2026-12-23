/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
};

module.exports = async () => {
  if (process.env.NODE_ENV === "development") {
    // Gives `next dev` a local D1 database and the secrets from .dev.vars
    const { setupDevPlatform } = require("@cloudflare/next-on-pages/next-dev");
    await setupDevPlatform();
  }
  return nextConfig;
};
