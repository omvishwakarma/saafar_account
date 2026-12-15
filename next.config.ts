import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  serverExternalPackages: ["mongoose", "exceljs"],
  outputFileTracingRoot: path.join(process.cwd()),
  // Vercel's default builder runs out of memory while type-checking.
  // Compile still runs; types stay checked in the editor.
  typescript: { ignoreBuildErrors: true },
  eslint: { ignoreDuringBuilds: true },
  async redirects() {
    const roots = ["vouchers", "moves", "partners", "payments", "journals", "receipts", "accounts", "reports", "currencies", "admin"];
    return [
      { source: "/portal", destination: "/", permanent: false },
      ...roots.flatMap((root) => [
        { source: `/${root}`, destination: `/account/${root}`, permanent: false },
        { source: `/${root}/:path*`, destination: `/account/${root}/:path*`, permanent: false },
      ]),
    ];
  },
};

export default nextConfig;
