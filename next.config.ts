import type { NextConfig } from "next";

const nextConfig: NextConfig = {  
  typescript: {
    // Отключаем проверку типов TypeScript при сборке
    ignoreBuildErrors: true,
  },
};

export default nextConfig;