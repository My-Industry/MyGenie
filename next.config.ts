import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  // The default bottom-left dev badge covers the Home tab of the mobile nav bar.
  devIndicators: { position: "top-right" },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "same-origin" },
        ],
      },
    ];
  },
};

export default config;
