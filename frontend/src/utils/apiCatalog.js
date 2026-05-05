export const apiCatalog = [
  {
    group: "Authentication",
    endpoints: [
      "POST /api/auth/register",
      "POST /api/auth/login",
      "POST /api/auth/logout",
      "POST /api/auth/password/change",
    ],
  },
  {
    group: "Users",
    endpoints: [
      "GET /api/users/me",
      "PATCH /api/users/me",
      "DELETE /api/users/me",
      "PATCH /api/users/me/subscription",
    ],
  },
  {
    group: "Signals",
    endpoints: [
      "GET /api/signals",
      "POST /api/admin/signals",
      "PATCH /api/admin/signals/:id",
      "PATCH /api/admin/signals/:id/publish",
    ],
  },
  {
    group: "Content",
    endpoints: [
      "GET /api/news",
      "POST /api/admin/news",
      "POST /api/admin/videos",
      "GET /api/blogs",
      "POST /api/admin/blogs",
      "POST /api/admin/newsletters",
      "POST /api/admin/courses",
      "POST /api/admin/media",
    ],
  },
  {
    group: "Integrations",
    endpoints: [
      "GET /api/market/btc/activity",
      "GET /api/integrations/binance/:userId",
      "GET /api/integrations/binance/price?symbol=BTCUSDT",
      "POST /api/integrations/binance/:userId/connect",
      "GET /api/integrations/binance/:userId/wallet",
      "POST /api/integrations/binance/:userId/orders",
      "DELETE /api/integrations/binance/:userId",
      "GET /api/wallets/fxhb/:userId",
      "POST /api/wallets/fxhb/:userId/deposit",
      "POST /api/wallets/fxhb/:userId/exchange",
      "POST /api/transfers/p2p",
    ],
  },
];
