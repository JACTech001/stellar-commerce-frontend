# Stellar Commerce Testnet integration checklist

This checklist exercises the three repositories together. It is a manual validation guide; the flow has not yet been executed against a funded wallet and deployed backend.

## 1. Prepare the backend

1. Deploy the backend PR after review, then configure its environment:
   - `DATABASE_URL`
   - `STELLAR_NETWORK=testnet`
   - `HORIZON_URL=https://horizon-testnet.stellar.org`
   - `FRONTEND_ORIGIN` set to the exact frontend origin (include the preview origin if testing a preview).
2. Apply migrations in order:
   - `database/migrations/001_initial_payment_links.sql`
   - `database/migrations/002_merchants_and_api_keys.sql`
3. Provision a merchant using the backend command:
   `npm run merchant:create -- "Merchant name" G...STELLAR_PUBLIC_ADDRESS`
4. Copy the printed `sc_live_` key immediately into a secret manager. It is not stored in plaintext and cannot be retrieved again.

## 2. Configure the frontend

Set these variables in the frontend deployment environment:

- `NEXT_PUBLIC_API_BASE_URL`: backend public API origin plus `/api/v1`.
- `BACKEND_API_URL`: same backend API origin plus `/api/v1`, server-side only.
- `MERCHANT_API_KEY`: the one-time merchant key, server-side only.
- `DASHBOARD_USERNAME` and `DASHBOARD_PASSWORD`: dashboard login credentials.
- `DASHBOARD_SESSION_SECRET`: a cryptographically random secret of at least 32 characters.

Never use a `NEXT_PUBLIC_` prefix for the merchant key, dashboard password, or session secret.

## 3. Execute a Testnet payment

1. Confirm the merchant Stellar address and customer wallet are funded on Stellar Testnet.
2. Install and unlock Varial/Freighter, and switch it to Stellar Testnet.
3. Sign in to the merchant dashboard.
4. Create a payment link using native XLM first. This avoids needing to configure a test asset issuer for the first run.
5. Copy the generated checkout URL and open it in a separate browser tab.
6. Confirm checkout shows the exact amount, merchant destination, Testnet network and expiry from the backend.
7. Connect the wallet. Confirm the checkout rejects a wallet connected to the wrong network.
8. Approve the payment in the wallet. Confirm the transaction is submitted to Horizon.
9. Confirm the backend marks the link as `PAID` only after independent Horizon verification.
10. Return to the dashboard and refresh. Confirm the payment status and transaction hash appear.

## 4. Negative checks

- Reject a wrong-network wallet before signing.
- Decline the wallet approval and confirm no paid status appears.
- Submit an unrelated or incorrect transaction hash and confirm backend verification rejects it.
- Try to verify a different transaction against an already-paid link and confirm it is rejected.
- Wait for an expiring link to expire and confirm it no longer accepts verification.
- Sign out and confirm merchant API proxy requests return HTTP 401.

## 5. Record evidence

Record the backend commit, frontend commit, Stellar Testnet transaction hash, payment-link ID, and screenshots of:
- the created payment link in the dashboard;
- the checkout showing the exact payment details;
- the wallet approval and submitted transaction;
- the backend-confirmed paid state in checkout and dashboard.

Do not include API keys, passwords, session cookies, seed phrases, or secret keys in screenshots or submission evidence.

## Known limitations

- Dashboard access currently uses one configured merchant API key and one configured login per deployment. It is not a multi-user merchant identity system.
- Webhook delivery, rate limiting, key rotation UI, and browser-level automated tests remain outstanding.
- Soroban escrow is a separate contract workflow and is not part of this direct-payment test.
- Passing CI validates compilation and existing automated tests; it does not replace this live Testnet walkthrough.
