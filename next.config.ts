import type { NextConfig } from "next";

// Configuration Minio via variables d'environnement
const MINIO_HOSTNAME = process.env.NEXT_PUBLIC_MINIO_HOSTNAME || '';
const MINIO_PORT = process.env.NEXT_PUBLIC_MINIO_PORT || '';

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: MINIO_HOSTNAME,
        port: MINIO_PORT,
        pathname: "/fonarev/**", // Permet de charger toutes les images du bucket 'fonarev'
      },
    ],
  },
};

export default nextConfig;
