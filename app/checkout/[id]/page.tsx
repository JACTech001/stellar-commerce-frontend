"use client";

import { useEffect, useState } from "react";
import "./checkout.css";

const assets = [
  { code: "USDC", name: "USD Coin", network: "Stellar", amount: "25.00" },
  { code: "XLM", name: "Stellar Lumens", network: "Stellar", amount: "25.00" },
];

export default function CheckoutPage({ params }: { params: Promise<{ id: string }> }) {
  const [paymentId, setPaymentId] = useState("demo-payment");
  const [asset, setAsset] = useState("USDC");
  const [seconds, setSeconds] = useState(14 * 60 + 59);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    params.then(({ id }) => { if (active) setPaymentId(id); });
    return () => { active = false; };
  }, [params]);

  useEffect(() => {
    const timer = window.setInterval(() => setSeconds((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const selected = assets.find((item) => item.code === asset) ?? assets[0];
  const time = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

  async function copyReference() {
    try {
      await navigator.clipboard.writeText(paymentId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <main className="checkout-shell">
      <header className="checkout-header">
        <a className="checkout-brand" href="/" aria-label="Stellar Commerce home">
          <span className="checkout-brand-mark">✳</span>
          <span>STELLAR<span>COMMERCE</span></span>
        </a>
        <span className="checkout-network"><i /> TESTNET CHECKOUT</span>
      </header>

      <section className="checkout-card" aria-labelledby="checkout-title">
        <div className="checkout-merchant">
          <div className="merchant-mark">N</div>
          <div><strong>Northstar Commerce</strong><span>Secure payment request</span></div>
          <span className="checkout-lock">⌑ Secure</span>
        </div>

        <div className="checkout-total">
          <span className="checkout-kicker">AMOUNT DUE</span>
          <h1 id="checkout-title">25.00 <small>{selected.code}</small></h1>
          <p>Website consultation · Invoice SC-2048</p>
        </div>

        <div className="checkout-expiry">
          <span><i /> Payment request expires in</span>
          <strong>{time}</strong>
        </div>

        <div className="checkout-section-label">CHOOSE A PAYMENT ASSET</div>
        <div className="asset-options" role="group" aria-label="Choose payment asset">
          {assets.map((item) => (
            <button key={item.code} className={asset === item.code ? "asset-option selected" : "asset-option"} onClick={() => setAsset(item.code)} aria-pressed={asset === item.code}>
              <span className={item.code === "USDC" ? "asset-logo usdc-logo" : "asset-logo xlm-logo"}>{item.code === "USDC" ? "$" : "✳"}</span>
              <span className="asset-copy"><strong>{item.code}</strong><small>{item.name}</small></span>
              <span className="asset-radio">{asset === item.code ? "✓" : ""}</span>
            </button>
          ))}
        </div>

        <div className="checkout-destination">
          <div className="destination-heading"><strong>Payment destination</strong><span>Stellar network</span></div>
          <div className="destination-placeholder">
            <div className="qr-placeholder" aria-hidden="true"><span>✳</span></div>
            <strong>Merchant wallet not connected</strong>
            <p>The merchant's Stellar destination will appear here when this checkout is connected to a live payment request.</p>
          </div>
          <div className="reference-row"><span>PAYMENT REFERENCE</span><code>{paymentId.length > 22 ? paymentId.slice(0, 10) + "…" + paymentId.slice(-7) : paymentId}</code><button onClick={copyReference} aria-label="Copy payment reference">{copied ? "✓ Copied" : "Copy"}</button></div>
        </div>

        <button className="checkout-pay-button" disabled>Pay {selected.amount} {selected.code} <span>→</span></button>
        <p className="checkout-disabled-note">Payment is unavailable in this preview. Wallet connection and on-chain verification are not enabled.</p>
        <div className="checkout-security"><span>⌑</span> Never share your wallet secret key or recovery phrase.</div>
      </section>

      <footer className="checkout-footer"><span>POWERED BY STELLAR COMMERCE</span><a href="/">Merchant infrastructure <span>↗</span></a></footer>
    </main>
  );
}
