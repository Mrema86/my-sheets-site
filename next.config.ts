import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    // Отключаем проверку ESLint при сборке
    ignoreDuringBuilds: true,
  },
  typescript: {
    // Отключаем проверку типов TypeScript при сборке
    ignoreBuildErrors: true,
  },
};

export default nextConfig;