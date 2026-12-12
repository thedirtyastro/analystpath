/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export so the whole course runs from any static host.
  output: "export",
  // Relative asset paths, so the export also works from a sub-folder.
  assetPrefix: process.env.NODE_ENV === "production" ? "./" : undefined,
  images: { unoptimized: true },
  reactStrictMode: true
};
export default nextConfig;
