"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import "./checkout.css";

type PaymentLink = {
  id: string;
  status: "PENDING" | "PAID" | "EXPIRED" | "CANCELLED";
  amount: string;
  assetCode: string;
  assetIssuer: string | null;
  merchantAddress: string;
  description: string | null;
  network: "testnet" | "public";
  expiresAt: string | null;
  transactionHash: string | null;
  verifiedAt: string | null;
};

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000/api/v1").replace(/\/$/, "");

function errorMessage(payload: unknown, fallback: string): string {
  if (payload && typeof payload === "object" && "message" in payload) {
    const message = (payload as { message?: unknown }).message;
    if (typeof message === "string") return message;
    if (Array.isArray(message)) return message.join(", ");
  }
  return fallback;
}

function formatRemaining(expiresAt: string | null, now: number): string | null {
  if (!expiresAt) return null;
  const remaining = Math.max(0, Math.floor((new Date(expiresAt).getTime() - now) / 1000));
  return String(Math.floor(remaining / 60)).padStart(2, "0") + ":" + String(remaining % 60).padStart(2, "0");
}

export default function CheckoutPage({ params }: { params: Promise<{ id: string }> }) {
  const [paymentId, setPaymentId] = useState("");
  const [payment, setPayment] = useState<PaymentLink | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [transactionHash, setTransactionHash] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    let active = true;
    params.then(({ id }) => {
      if (active) setPaymentId(id);
    });
    return () => { active = false; };
  }, [params]);

  useEffect(() => {
    if (!paymentId) return;
    const controller = new AbortController();
    setLoading(true);
    fetch(API_BASE + "/payment-links/" + encodeURIComponent(paymentId), {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        const payload = await response.json();
        if (!response.ok) throw new Error(errorMessage(payload, "Unable to load this payment request."));
        return payload.paymentLink as PaymentLink;
      })
      .then((value) => {
        setPayment(value);
        setError("");
      })
      .catch((reason: unknown) => {
        if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : "Unable to load this payment request.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [paymentId]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const remaining = useMemo(() => formatRemaining(payment?.expiresAt ?? null, now), [payment?.expiresAt, now]);
  const expiredLocally = Boolean(payment?.status === "PENDING" && payment.expiresAt && remaining === "00:00");

  async function copyAddress() {
    if (!payment) return;
    try {
      await navigator.clipboard.writeText(payment.merchantAddress);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setNotice("Clipboard access is unavailable. Copy the address manually.");
    }
  }

  async function submitVerification(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!payment || !/^[0-9a-fA-F]{64}$/.test(transactionHash.trim())) {
      setNotice("Enter the 64-character Stellar transaction hash.");
      return;
    }
    setVerifying(true);
    setNotice("");
    try {
      const response = await fetch(API_BASE + "/payment-links/" + encodeURIComponent(payment.id) + "/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transactionHash: transactionHash.trim() }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(errorMessage(payload, "Transaction verification failed. Please try again."));
      setPayment(payload.paymentLink as PaymentLink);
      setNotice(payload.alreadyVerified ? "This payment was already verified." : "Payment verified successfully on Stellar.");
    } catch (reason) {
      setNotice(reason instanceof Error ? reason.message : "Unable to verify this transaction right now.");
    } finally {
      setVerifying(false);
    }
  }

  const isPaid = payment?.status === "PAID";
  const isUnavailable = payment?.status === "EXPIRED" || payment?.status === "CANCELLED" || expiredLocally;

  return (
    <main className="checkout-shell">
      <header className="checkout-header">
        <a className="checkout-brand" href="/" aria-label="Stellar Commerce home">
          <span className="checkout-brand-mark">✳</span>
          <span>STELLAR<span>COMMERCE</span></span>
        </a>
        <span className="checkout-network"><i /> {payment?.network === "public" ? "STELLAR PUBLIC NETWORK" : "STELLAR TESTNET"}</span>
      </header>

      <section className="checkout-card" aria-labelledby="checkout-title">
        {loading ? (
          <div className="checkout-state"><span className="checkout-spinner" /><strong>Loading payment request</strong><p>Connecting to the merchant payment service.</p></div>
        ) : error ? (
          <div className="checkout-state"><span className="checkout-state-icon">!</span><strong>Payment request unavailable</strong><p>{error}</p><a href="/">Return to Stellar Commerce</a></div>
        ) : payment ? (
          <>
            <div className="checkout-merchant">
              <div className="merchant-mark">✳</div>
              <div><strong>Merchant payment request</strong><span>Verified by Stellar Commerce</span></div>
              <span className={"checkout-status status-" + payment.status.toLowerCase()}>{payment.status}</span>
            </div>

            <div className="checkout-total">
              <span className="checkout-kicker">AMOUNT DUE</span>
              <h1 id="checkout-title">{payment.amount} <small>{payment.assetCode}</small></h1>
              <p>{payment.description || "Stellar payment request"}</p>
            </div>

            {payment.expiresAt && payment.status === "PENDING" && (
              <div className="checkout-expiry">
                <span><i /> {expiredLocally ? "Expiry reached — refreshing status" : "Payment request expires in"}</span>
                <strong>{remaining}</strong>
              </div>
            )}

            <div className="checkout-destination">
              <div className="destination-heading"><strong>Payment destination</strong><span>{payment.network === "public" ? "Stellar Public" : "Stellar Testnet"}</span></div>
              <div className="destination-address">
                <span className="destination-address-icon">✳</span>
                <code>{payment.merchantAddress}</code>
                <button type="button" onClick={copyAddress}>{copied ? "Copied" : "Copy"}</button>
              </div>
              {payment.assetIssuer && <p className="asset-issuer">Asset issuer: <code>{payment.assetIssuer}</code></p>}
              <div className="reference-row"><span>PAYMENT REFERENCE</span><code>{payment.id}</code></div>
            </div>

            {isPaid ? (
              <div className="checkout-result success"><strong>Payment confirmed</strong><p>The backend independently verified this transaction on Stellar.</p>{payment.transactionHash && <code>{payment.transactionHash}</code>}</div>
            ) : isUnavailable ? (
              <div className="checkout-result warning"><strong>Payment request {expiredLocally ? "expired" : payment.status.toLowerCase()}</strong><p>This request is no longer accepting payment verification.</p></div>
            ) : (
              <>
                <div className="checkout-instructions"><strong>Complete payment in your Stellar wallet</strong><p>Send the exact amount and asset to the destination above using the displayed network. Then submit your transaction hash below. A submitted hash is not confirmation; the server checks it against Stellar.</p></div>
                <form className="verify-form" onSubmit={submitVerification}>
                  <label htmlFor="transaction-hash">Stellar transaction hash</label>
                  <input id="transaction-hash" value={transactionHash} onChange={(event) => setTransactionHash(event.target.value)} placeholder="64-character transaction hash" autoComplete="off" spellCheck={false} />
                  <button className="checkout-pay-button" type="submit" disabled={verifying || expiredLocally}>
                    {verifying ? "Verifying on Stellar…" : "Verify payment"} <span>→</span>
                  </button>
                </form>
              </>
            )}
            {notice && <p className="checkout-notice" role="status">{notice}</p>}
            <div className="checkout-security"><span>⌑</span> Never share your wallet secret key or recovery phrase.</div>
          </>
        ) : null}
      </section>

      <footer className="checkout-footer"><span>POWERED BY STELLAR COMMERCE</span><a href="/">Merchant infrastructure <span>↗</span></a></footer>
    </main>
  );
}
