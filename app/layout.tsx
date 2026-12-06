import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Stellar Commerce Infrastructure",
  description:
    "A developer-first foundation for payment links, transaction verification and programmable escrow on the Stellar network.",
  metadataBase: new URL("https://stellar-commerce-frontend-six.vercel.app"),
  openGraph: {
    title: "Stellar Commerce Infrastructure",
    description:
      "Commerce payments, verification and programmable escrow — built on Stellar.",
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
