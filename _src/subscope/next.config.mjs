/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  basePath: "/subscriptionhiketracker",
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
};
export default nextConfig;
