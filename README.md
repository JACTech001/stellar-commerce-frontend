# Stellar Commerce Frontend

Next.js customer checkout and merchant workspace for Stellar Commerce Infrastructure.

## Implemented customer checkout

The hosted checkout at /checkout/:id loads the payment link from NEXT_PUBLIC_API_BASE_URL, displays the server-defined amount, asset, issuer, destination, network and expiry, and submits a 64-character Stellar transaction hash to the backend for independent verification. It reflects the backend's pending, paid, expired and cancelled states. A hash submission is not treated as payment confirmation.

Customers currently send the payment using their own Stellar wallet and paste the resulting transaction hash. In-page wallet connection, transaction construction/signing, and automated transaction submission are not implemented yet.

## Merchant dashboard status

The dashboard overview, transaction table and payment-link management surfaces still use illustrative local sample data. They are not connected to authenticated merchant endpoints yet. Never treat sample dashboard records as live payments.

## Local development

1. Run npm install.
2. Set NEXT_PUBLIC_API_BASE_URL in .env.local to the backend API origin plus /api/v1 (for example http://localhost:4000/api/v1).
3. Run npm run dev.

## Deployment

Set NEXT_PUBLIC_API_BASE_URL in Vercel to the deployed backend's public API origin plus /api/v1. Only public API URLs belong in NEXT_PUBLIC_* variables. Merchant API keys, database credentials and wallet secrets must never be exposed to browser code.

## Validation

Run npm run typecheck and npm run build. Before production, add browser-level checkout tests, wallet signing integration, and authenticated dashboard server-side integration.