import type { NextConfig } from "next";

const nextConfig = {
  serverExternalPackages: ["@napi-rs/canvas"],
  outputFileTracingIncludes: {
    "/api/card/*": ["./node_modules/@fontsource/roboto/files/roboto-{latin,cyrillic}-{500,700,900}-normal.woff"],
  },
  async redirects() {
    return [
      {
        source: "/blog", // Главная блога
        destination: "/horoscopes",
        permanent: true, // 301 редирект (для SEO)
      },
      {
        source: "/blog/:slug*", // Все статьи блога
        destination: "/horoscopes/:slug*",
        permanent: true,
      },
      {
        source:
          "/horoscopes/taro-prognoz-na-may-2026-dlya-dev-lyubov-dengi-i-peremeny",
        destination:
          "/horoscopes/taro-prognoz-na-may-2026-dlya-vodoleev-lyubov-dengi-i-peremeny",
        permanent: true,
      },
      {
        source: "/horoscopes/kak-uznat-svoy-cvet-po-date-rozhdeniya",
        destination: "/articles/kak-uznat-svoy-cvet-po-date-rozhdeniya",
        permanent: true,
      },
      {
        source: "/horoscopes/cveta-dney-nedeli-tablica",
        destination: "/articles/cveta-dney-nedeli-tablica",
        permanent: true,
      },
      {
        source: "/horoscopes/kak-sostavit-lichnuyu-cvetovuyu-palitru",
        destination: "/articles/kak-sostavit-lichnuyu-cvetovuyu-palitru",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
