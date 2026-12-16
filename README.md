# Stellar Commerce Frontend

Next.js customer checkout and merchant workspace for Stellar Commerce Infrastructure.

## Implemented customer checkout

The hosted checkout at /checkout/:id loads the payment link from NEXT_PUBLIC_API_BASE_URL, displays the server-defined amount, asset, issuer, destination, network and expiry, and submits a 64-character Stellar transaction hash to the backend for independent verification. It reflects the backend's pending, paid, expired and cancelled states. A hash submission is not treated as payment confirmation.

The checkout supports the Varial (formerly Freighter) browser wallet: it checks the wallet connection and network, builds the exact payment from the server-defined link, asks the wallet to sign, submits the signed transaction to the matching Horizon network, and sends the resulting hash to the backend for independent verification. Customers without the extension can still pay from another Stellar wallet and paste their transaction hash.

## Merchant dashboard status

The merchant dashboard has a signed login session and a server-side proxy to the backend. Payment-link creation and listing use the authenticated merchant API key; overview metrics and the payment activity table are derived from the merchant's payment-link records. Paid volume is grouped by asset, and the dashboard displays the backend verification status and transaction hash where available. The current deployment uses one configured merchant API key and one dashboard login, not multi-user account management.

## Local development

1. Run npm install.
2. Copy .env.example to .env.local.
3. Set NEXT_PUBLIC_API_BASE_URL to the backend API origin plus /api/v1.
4. Set BACKEND_API_URL, MERCHANT_API_KEY, DASHBOARD_USERNAME, DASHBOARD_PASSWORD, and DASHBOARD_SESSION_SECRET. The session secret must contain at least 32 characters.
5. Run npm run dev.

The merchant dashboard uses a single configured merchant API key and dashboard login per deployment. Its signed session is stored in an HttpOnly cookie with an eight-hour expiry. The API key and dashboard credentials are used only on the server; do not expose them in browser code.

## Deployment

Set NEXT_PUBLIC_API_BASE_URL in Vercel to the deployed backend's public API origin plus /api/v1. Only public API URLs belong in NEXT_PUBLIC_* variables. Merchant API keys, database credentials and wallet secrets must never be exposed to browser code.

## Testnet integration

Follow [the Testnet integration checklist](docs/testnet-integration-checklist.md) to configure the backend and frontend, provision a merchant, and manually verify a payment using a funded Stellar Testnet wallet.

## Validation

Run npm run typecheck and npm run build. Before production, add browser-level tests for dashboard login and payment-link creation, exercise wallet approval and decline on Stellar Testnet, and add multi-user merchant account management.