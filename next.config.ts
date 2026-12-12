import type { NextConfig } from "next";

const config: NextConfig = {
  // Материалы читаются с диска при сборке; страницы — статические (generateStaticParams)
  reactStrictMode: true,
};

export default config;
