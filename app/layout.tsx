import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Stellar Commerce | Merchant Payments",
  description:
    "Merchant workspace for Stellar payment links, payment activity and transaction operations.",
  metadataBase: new URL("https://stellar-commerce-frontend-six.vercel.app"),
  openGraph: {
    title: "Stellar Commerce | Merchant Payments",
    description:
      "Manage payment requests and transaction activity on Stellar.",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
