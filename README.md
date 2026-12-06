# Stellar Commerce Frontend

Next.js customer payment experiences and merchant dashboard for Stellar Commerce Infrastructure.

## Current foundation
- Next.js App Router with TypeScript.
- Responsive landing page describing the platform without implying that payment flows are already live.
- Backend API origin configured through `NEXT_PUBLIC_API_BASE_URL`.
- Dark visual foundation with a restrained lime accent.

## Local development
```bash
npm install
cp .env.example .env.local
npm run dev
```

## Deployment
Connect this repository to Vercel with the project root at the repository root. Set `NEXT_PUBLIC_API_BASE_URL` to the deployed backend API origin plus `/api/v1`.

## Important
This is the application foundation only. Wallet connection, payment creation, transaction status, authentication and merchant workflows must be implemented and tested before production use. Never put private keys or secrets in browser-exposed environment variables.
